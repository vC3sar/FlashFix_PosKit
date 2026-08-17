const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const dayjs = require('dayjs');
const { getDb } = require('./database');
const { getPdfsDir } = require('./files.service');
const { getAppSettings } = require('./settings.service');
const {
    PDF_THEME,
    safeText,
    formatDate,
    ensureSpace,
    drawHeader,
    drawSectionHeading,
    drawInfoCard,
    drawTableHeader,
    drawTableRow,
    drawSummaryBox,
    drawCallout,
    drawFooter
} = require('./pdf-layout');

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
        const productId = item.product_id ? Number(item.product_id) : null;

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
            product_id: productId,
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
    let baseQuery = ' FROM sales WHERE 1=1';
    const params = {};

    if (filters.search) {
        const search = String(filters.search).trim();
        baseQuery += ` AND (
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
            baseQuery += ' AND status = @status';
            params.status = status;
        }
    }

    // Count total matches
    const totalResult = db.prepare('SELECT COUNT(*) as count' + baseQuery).get(params);
    const total = totalResult ? totalResult.count : 0;

    let query = 'SELECT *' + baseQuery + ' ORDER BY datetime(created_at) DESC, id DESC LIMIT @limit OFFSET @offset';
    
    let limit = parseInt(filters.limit, 10);
    if (isNaN(limit) || limit <= 0) {
        limit = 50;
    }
    let offset = parseInt(filters.offset, 10);
    if (isNaN(offset) || offset < 0) {
        offset = 0;
    }
    
    params.limit = limit;
    params.offset = offset;

    const data = db.prepare(query).all(params);
    return { data, total };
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
            INSERT INTO sale_items (sale_id, description, quantity, unit_price, line_total, product_id, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        for (const item of items) {
            insertItem.run(info.lastInsertRowid, item.description, item.quantity, item.unit_price, item.line_total, item.product_id, now);

            // Si el concepto está enlazado a un producto del inventario, descontar existencias y registrar movimiento
            if (item.product_id) {
                // Registrar movimiento de salida
                db.prepare(`
                    INSERT INTO inventory_movements (product_id, type, quantity, concept, created_at)
                    VALUES (?, 'Salida', ?, ?, ?)
                `).run(item.product_id, item.quantity, `Venta Folio ${folio}`, now);

                // Descontar del inventario
                db.prepare(`
                    UPDATE inventory
                    SET stock = stock - ?,
                        updated_at = ?
                    WHERE id = ?
                `).run(item.quantity, now, item.product_id);
            }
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
            const appSettings = getAppSettings();
            const businessName = appSettings.business_name;
            const businessLogo = appSettings.business_logo;
            const pdfsDir = getPdfsDir();
            const filePath = path.join(pdfsDir, `Ticket_${saleWithItems.folio}.pdf`);
            const doc = new PDFDocument({ margin: 42, size: 'A4' });
            const stream = fs.createWriteStream(filePath);

            doc.pipe(stream);

            drawHeader(doc, {
                businessName,
                businessLogo,
                title: 'Ticket de venta',
                subtitle: 'Comprobante comercial listo para imprimir o compartir por WhatsApp',
                badge: `Folio ${saleWithItems.folio}`
            });

            const contentWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
            const cardGap = 12;
            const cardHeight = 126;
            const leftCardWidth = Math.round((contentWidth * 0.58) - (cardGap / 2));
            const rightCardWidth = contentWidth - leftCardWidth - cardGap;
            const cardsY = doc.y;
            const customerPhone = safeText(saleWithItems.customer_phone, 'Sin teléfono');

            drawInfoCard(doc, {
                x: doc.page.margins.left,
                y: cardsY,
                w: leftCardWidth,
                h: cardHeight,
                title: 'Datos de la venta',
                accentColor: PDF_THEME.primary,
                items: [
                    { label: 'Folio', value: saleWithItems.folio, valueColor: PDF_THEME.primary },
                    { label: 'Fecha', value: formatDate(saleWithItems.created_at), valueColor: PDF_THEME.text },
                    { label: 'Método de pago', value: saleWithItems.payment_method, valueColor: PDF_THEME.text },
                    {
                        label: 'Estado',
                        value: saleWithItems.status,
                        valueColor: saleWithItems.status === 'Cancelada' ? PDF_THEME.danger : PDF_THEME.success
                    }
                ]
            });

            drawInfoCard(doc, {
                x: doc.page.margins.left + leftCardWidth + cardGap,
                y: cardsY,
                w: rightCardWidth,
                h: cardHeight,
                title: 'Cliente',
                accentColor: PDF_THEME.accent,
                items: [
                    { label: 'Nombre', value: saleWithItems.customer_name || 'Público general', valueColor: PDF_THEME.text },
                    { label: 'Teléfono', value: customerPhone, valueColor: PDF_THEME.text },
                    {
                        label: 'Nota',
                        value: saleWithItems.note ? 'Incluida en el comprobante' : 'Sin nota',
                        valueColor: saleWithItems.note ? PDF_THEME.primary : PDF_THEME.muted
                    }
                ]
            });

            doc.y = cardsY + cardHeight + 18;

            drawSectionHeading(doc, 'Conceptos', 'Productos y servicios facturados');

            const tableX = doc.page.margins.left;
            const tableWidths = [
                Math.round(contentWidth * 0.52),
                Math.round(contentWidth * 0.12),
                Math.round(contentWidth * 0.18),
                contentWidth - Math.round(contentWidth * 0.52) - Math.round(contentWidth * 0.12) - Math.round(contentWidth * 0.18)
            ];

            drawTableHeader(doc, {
                x: tableX,
                y: doc.y,
                widths: tableWidths,
                labels: ['Descripción', 'Cant.', 'P. unitario', 'Importe']
            });
            doc.y += 32;

            saleWithItems.items.forEach((item, index) => {
                const description = safeText(item.description, 'Concepto');
                const rowHeight = Math.max(30, doc.heightOfString(description, { width: tableWidths[0] - 20 }) + 16);
                if (doc.y + rowHeight > doc.page.height - doc.page.margins.bottom - 140) {
                    doc.addPage();
                    drawSectionHeading(doc, 'Conceptos', 'Continuación');
                    drawTableHeader(doc, {
                        x: tableX,
                        y: doc.y,
                        widths: tableWidths,
                        labels: ['Descripción', 'Cant.', 'P. unitario', 'Importe']
                    });
                    doc.y += 32;
                }

                drawTableRow(doc, {
                    x: tableX,
                    y: doc.y,
                    widths: tableWidths,
                    values: [
                        description,
                        String(item.quantity),
                        `$${formatMoney(item.unit_price)}`,
                        `$${formatMoney(item.line_total)}`
                    ],
                    fill: index % 2 === 0 ? PDF_THEME.soft : '#ffffff',
                    textColors: [
                        PDF_THEME.text,
                        PDF_THEME.text,
                        PDF_THEME.text,
                        PDF_THEME.primary
                    ]
                });
                doc.y += rowHeight + 8;
            });

            doc.y += 6;

            const summaryWidth = 238;
            const summaryX = doc.page.margins.left + contentWidth - summaryWidth;
            const summaryLines = [
                { label: 'Subtotal', value: `$${formatMoney(saleWithItems.subtotal)}` },
                { label: 'Descuento', value: `$${formatMoney(saleWithItems.discount)}` },
                { label: 'Total', value: `$${formatMoney(saleWithItems.total)}`, valueColor: PDF_THEME.primary }
            ];

            if (saleWithItems.payment_method === 'Efectivo') {
                summaryLines.push(
                    { label: 'Recibido', value: `$${formatMoney(saleWithItems.cash_received)}` },
                    { label: 'Cambio', value: `$${formatMoney(saleWithItems.change_amount)}`, valueColor: PDF_THEME.success }
                );
            }

            if (doc.y + (summaryLines.length * 26 + 36) > doc.page.height - doc.page.margins.bottom - 70) {
                doc.addPage();
                doc.y = doc.page.margins.top;
            }

            const summaryHeight = drawSummaryBox(doc, {
                x: summaryX,
                y: doc.y,
                w: summaryWidth,
                lines: summaryLines,
                highlightIndex: 2,
                title: 'Resumen de cobro'
            });
            doc.y += summaryHeight + 12;

            if (saleWithItems.note) {
                ensureSpace(doc, 92);
                doc.y = Math.max(doc.y, doc.page.margins.top + 8);
                const noteHeight = drawCallout(doc, {
                    x: doc.page.margins.left,
                    y: doc.y,
                    w: contentWidth,
                    title: 'Nota',
                    body: saleWithItems.note,
                    accentColor: PDF_THEME.accent
                });
                doc.y += noteHeight + 12;
            }

            if (saleWithItems.status === 'Cancelada') {
                ensureSpace(doc, 92);
                const cancelHeight = drawCallout(doc, {
                    x: doc.page.margins.left,
                    y: doc.y,
                    w: contentWidth,
                    title: 'Cancelación',
                    body: saleWithItems.cancellation_reason || 'N/A',
                    accentColor: PDF_THEME.danger
                });
                doc.y += cancelHeight + 12;
            }

            drawFooter(
                doc,
                `Comprobante emitido por ${businessName}. Conserva este documento para aclaraciones o devoluciones.`,
                `Generado ${dayjs().format('DD/MM/YYYY HH:mm')}`
            );

            doc.end();

            stream.on('finish', () => resolve(filePath));
            stream.on('error', reject);
        } catch (error) {
            reject(error);
        }
    });
}

function updateSaleNote(id, note) {
    const db = getDb();
    const now = dayjs().toISOString();
    const updatedNote = String(note || '').trim() || null;
    db.prepare(`
        UPDATE sales
        SET note = ?,
            updated_at = ?
        WHERE id = ?
    `).run(updatedNote, now, id);
    return getSaleById(id);
}

module.exports = {
    listSales,
    getSaleById,
    createSale,
    cancelSale,
    generateSaleTicket,
    updateSaleNote
};
