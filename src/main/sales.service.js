const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const dayjs = require('dayjs');
const { getDb } = require('./database');
const { getPdfsDir } = require('./files.service');

const PAYMENT_METHODS = ['Efectivo', 'Transferencia', 'Tarjeta', 'Mixto'];
const SALE_STATUSES = ['Completada', 'Cancelada'];

function normalizeMoney(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) {
        return 0;
    }
    return Math.round(amount * 100) / 100;
}

function normalizeQuantity(value) {
    const quantity = Number(value);
    if (!Number.isFinite(quantity)) {
        return 0;
    }
    return Math.round(quantity * 1000) / 1000;
}

function formatMoney(value) {
    return normalizeMoney(value).toFixed(2);
}

function getNextSaleFolio(now = dayjs()) {
    const db = getDb();
    const year = now.year();
    const prefix = `V-${year}-`;
    const latest = db.prepare(`
        SELECT folio
        FROM sales
        WHERE folio LIKE ?
        ORDER BY folio DESC
        LIMIT 1
    `).get(`${prefix}%`);

    const lastSequence = latest?.folio ? Number(String(latest.folio).slice(prefix.length)) : 0;
    const nextSequence = Number.isFinite(lastSequence) ? lastSequence + 1 : 1;
    return `${prefix}${String(nextSequence).padStart(4, '0')}`;
}

function normalizeSaleItems(items = []) {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error('Agrega al menos un concepto a la venta.');
    }

    return items.map((item) => {
        const description = String(item.description || '').trim();
        const quantity = normalizeQuantity(item.quantity);
        const unitPrice = normalizeMoney(item.unit_price);

        if (!description) {
            throw new Error('Cada concepto debe tener descripción.');
        }
        if (quantity <= 0) {
            throw new Error('La cantidad debe ser mayor a cero.');
        }
        if (unitPrice < 0) {
            throw new Error('El precio unitario no puede ser negativo.');
        }

        return {
            description,
            quantity,
            unit_price: unitPrice,
            line_total: normalizeMoney(quantity * unitPrice)
        };
    });
}

function getSaleById(id) {
    const db = getDb();
    const sale = db.prepare('SELECT * FROM sales WHERE id = ?').get(id);
    if (!sale) return null;

    sale.items = db.prepare(`
        SELECT *
        FROM sale_items
        WHERE sale_id = ?
        ORDER BY id ASC
    `).all(id);

    return sale;
}

function listSales(filters = {}) {
    const db = getDb();
    let query = 'SELECT * FROM sales WHERE 1=1';
    const params = {};

    if (filters.search) {
        const search = String(filters.search).trim();
        query += ` AND (
            folio LIKE @search OR
            customer_name LIKE @search OR
            customer_phone LIKE @search OR
            payment_method LIKE @search OR
            status LIKE @search
        )`;
        params.search = `%${search}%`;
    }

    if (filters.status) {
        const status = String(filters.status).trim();
        if (SALE_STATUSES.includes(status)) {
            query += ' AND status = @status';
            params.status = status;
        }
    }

    query += ' ORDER BY datetime(created_at) DESC, id DESC LIMIT @limit OFFSET @offset';
    params.limit = filters.limit || 50;
    params.offset = filters.offset || 0;

    return db.prepare(query).all(params);
}

function createSale(saleData = {}) {
    const db = getDb();
    const now = dayjs().toISOString();
    const items = normalizeSaleItems(saleData.items);
    const subtotal = normalizeMoney(items.reduce((sum, item) => sum + item.line_total, 0));
    const discount = normalizeMoney(saleData.discount || 0);

    if (discount < 0) {
        throw new Error('El descuento no puede ser negativo.');
    }
    if (discount > subtotal) {
        throw new Error('El descuento no puede ser mayor al subtotal.');
    }

    const total = normalizeMoney(subtotal - discount);
    const paymentMethod = String(saleData.payment_method || '').trim();
    if (!PAYMENT_METHODS.includes(paymentMethod)) {
        throw new Error('Selecciona un método de pago válido.');
    }

    const cashReceived = saleData.cash_received === undefined || saleData.cash_received === null || saleData.cash_received === ''
        ? null
        : normalizeMoney(saleData.cash_received);
    let changeAmount = null;

    if (paymentMethod === 'Efectivo') {
        if (cashReceived === null || cashReceived < total) {
            throw new Error('El monto recibido debe cubrir el total de la venta.');
        }
        changeAmount = normalizeMoney(cashReceived - total);
    }

    const customerName = String(saleData.customer_name || '').trim() || 'Público general';
    const customerPhone = String(saleData.customer_phone || '').trim();
    const note = String(saleData.note || '').trim();

    const transaction = db.transaction(() => {
        const folio = getNextSaleFolio(dayjs(now));
        const info = db.prepare(`
            INSERT INTO sales (
                folio, customer_name, customer_phone, note, subtotal, discount, total,
                payment_method, cash_received, change_amount, status, created_at, updated_at
            ) VALUES (
                @folio, @customer_name, @customer_phone, @note, @subtotal, @discount, @total,
                @payment_method, @cash_received, @change_amount, @status, @created_at, @updated_at
            )
        `).run({
            folio,
            customer_name: customerName,
            customer_phone: customerPhone,
            note,
            subtotal,
            discount,
            total,
            payment_method: paymentMethod,
            cash_received: cashReceived,
            change_amount: changeAmount,
            status: 'Completada',
            created_at: now,
            updated_at: now
        });

        const insertItem = db.prepare(`
            INSERT INTO sale_items (sale_id, description, quantity, unit_price, line_total, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
        `);
        for (const item of items) {
            insertItem.run(info.lastInsertRowid, item.description, item.quantity, item.unit_price, item.line_total, now);
        }

        return info.lastInsertRowid;
    });

    const saleId = transaction();
    return getSaleById(saleId);
}

function cancelSale(id, reason) {
    const db = getDb();
    const sale = getSaleById(id);
    if (!sale) throw new Error('Sale not found');
    if (sale.status === 'Cancelada') {
        return sale;
    }

    const cancellationReason = String(reason || '').trim();
    if (!cancellationReason) {
        throw new Error('Captura el motivo de cancelación.');
    }

    const now = dayjs().toISOString();
    db.prepare(`
        UPDATE sales
        SET status = 'Cancelada',
            cancellation_reason = ?,
            cancelled_at = ?,
            updated_at = ?
        WHERE id = ?
    `).run(cancellationReason, now, now, id);

    return getSaleById(id);
}

async function generateSaleTicket(sale) {
    const saleWithItems = sale?.items ? sale : getSaleById(sale?.id);
    if (!saleWithItems) {
        throw new Error('Sale not found');
    }

    return new Promise((resolve, reject) => {
        try {
            const db = getDb();
            const businessName = db.prepare("SELECT value FROM settings WHERE key = 'business_name'").get()?.value || 'ReparaCell Cabada';
            const pdfsDir = getPdfsDir();
            const filePath = path.join(pdfsDir, `Ticket_${saleWithItems.folio}.pdf`);
            const doc = new PDFDocument({ margin: 36, size: 'A4' });
            const stream = fs.createWriteStream(filePath);

            doc.pipe(stream);

            doc.fontSize(22).font('Helvetica-Bold').text(businessName, { align: 'center' });
            doc.moveDown(0.35);
            doc.fontSize(12).font('Helvetica').text('Ticket de venta', { align: 'center' });
            doc.moveDown();

            doc.font('Helvetica-Bold').text(`Folio: ${saleWithItems.folio}`);
            doc.font('Helvetica').text(`Fecha: ${dayjs(saleWithItems.created_at).format('DD/MM/YYYY HH:mm')}`);
            doc.text(`Cliente: ${saleWithItems.customer_name || 'Público general'}`);
            if (saleWithItems.customer_phone) {
                doc.text(`Teléfono: ${saleWithItems.customer_phone}`);
            }
            doc.text(`Método de pago: ${saleWithItems.payment_method}`);
            doc.text(`Estado: ${saleWithItems.status}`);
            doc.moveDown();

            doc.font('Helvetica-Bold').text('Conceptos');
            doc.moveDown(0.3);
            saleWithItems.items.forEach((item) => {
                doc.font('Helvetica-Bold').text(item.description);
                doc.font('Helvetica').text(`${item.quantity} x $${formatMoney(item.unit_price)} = $${formatMoney(item.line_total)}`);
                doc.moveDown(0.25);
            });

            doc.moveDown();
            doc.font('Helvetica-Bold').text(`Subtotal: $${formatMoney(saleWithItems.subtotal)}`, { align: 'right' });
            doc.text(`Descuento: $${formatMoney(saleWithItems.discount)}`, { align: 'right' });
            doc.fontSize(16).text(`Total: $${formatMoney(saleWithItems.total)}`, { align: 'right' });
            doc.fontSize(12).font('Helvetica');
            if (saleWithItems.payment_method === 'Efectivo') {
                doc.text(`Recibido: $${formatMoney(saleWithItems.cash_received)}`, { align: 'right' });
                doc.text(`Cambio: $${formatMoney(saleWithItems.change_amount)}`, { align: 'right' });
            }

            if (saleWithItems.note) {
                doc.moveDown();
                doc.font('Helvetica-Bold').text('Nota:');
                doc.font('Helvetica').text(saleWithItems.note);
            }

            if (saleWithItems.status === 'Cancelada') {
                doc.moveDown();
                doc.font('Helvetica-Bold').text('Cancelación:');
                doc.font('Helvetica').text(saleWithItems.cancellation_reason || 'N/A');
            }

            doc.moveDown(2);
            doc.fontSize(10).text('Gracias por tu compra.', { align: 'center' });
            doc.end();

            stream.on('finish', () => resolve(filePath));
            stream.on('error', reject);
        } catch (error) {
            reject(error);
        }
    });
}

module.exports = {
    listSales,
    getSaleById,
    createSale,
    cancelSale,
    generateSaleTicket
};
