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

const PAYMENT_METHODS = ['Efectivo', 'Transferencia', 'Tarjeta', 'Mixto', 'Crédito'];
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

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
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
        const discount = Math.max(0, normalizeMoney(item.discount || 0));
        const productId = item.product_id ? Number(item.product_id) : null;
        const orderId = item.order_id ? Number(item.order_id) : null;
        const deliverOrder = Boolean(item.deliver_order);

        if (!description) {
            throw new Error('Cada concepto debe tener descripción.');
        }
        if (quantity <= 0) {
            throw new Error('La cantidad debe ser mayor a cero.');
        }
        if (unitPrice < 0) {
            throw new Error('El precio unitario no puede ser negativo.');
        }

        const gross = normalizeMoney(quantity * unitPrice);
        const clampedDiscount = Math.min(discount, gross);

        return {
            product_id: productId,
            order_id: orderId,
            deliver_order: deliverOrder,
            description,
            quantity,
            unit_price: unitPrice,
            discount: clampedDiscount,
            line_total: normalizeMoney(Math.max(gross - clampedDiscount, 0))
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

    sale.payments = db.prepare(`
        SELECT *
        FROM sale_payments
        WHERE sale_id = ?
        ORDER BY id ASC
    `).all(id);

    const returns = db.prepare(`
        SELECT *
        FROM sale_returns
        WHERE sale_id = ?
        ORDER BY datetime(created_at) DESC, id DESC
    `).all(id);

    const getReturnItems = db.prepare('SELECT * FROM sale_return_items WHERE return_id = ? ORDER BY id ASC');
    sale.returns = returns.map(r => ({
        ...r,
        items: getReturnItems.all(r.id)
    }));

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

    let customerId = saleData.customer_id ? Number(saleData.customer_id) : null;
    let customerRecord = null;
    if (customerId) {
        customerRecord = db.prepare('SELECT * FROM customers WHERE id = ?').get(customerId);
        if (!customerRecord) {
            customerId = null;
        }
    }

    let cashReceived = saleData.cash_received === undefined || saleData.cash_received === null || saleData.cash_received === ''
        ? null
        : normalizeMoney(saleData.cash_received);
    let changeAmount = null;
    let creditBalance = 0;
    const paymentRecords = [];

    if (paymentMethod === 'Efectivo') {
        if (cashReceived === null || cashReceived < total) {
            throw new Error('El monto recibido debe cubrir el total de la venta.');
        }
        changeAmount = normalizeMoney(cashReceived - total);
        if (total > 0) {
            paymentRecords.push({ method: 'Efectivo', amount: total });
        }
    } else if (paymentMethod === 'Tarjeta' || paymentMethod === 'Transferencia') {
        if (total > 0) {
            paymentRecords.push({ method: paymentMethod, amount: total });
        }
    } else if (paymentMethod === 'Mixto') {
        const rawPayments = Array.isArray(saleData.payments) ? saleData.payments : [];
        const validLines = rawPayments
            .map(p => ({
                method: String(p.method || '').trim(),
                amount: normalizeMoney(p.amount)
            }))
            .filter(p => ['Efectivo', 'Tarjeta', 'Transferencia'].includes(p.method) && p.amount > 0);

        if (validLines.length === 0) {
            if (total > 0) {
                paymentRecords.push({ method: 'Efectivo', amount: total });
                cashReceived = total;
                changeAmount = 0;
            }
        } else {
            const sumPaid = normalizeMoney(validLines.reduce((s, p) => s + p.amount, 0));
            if (sumPaid < total) {
                throw new Error(`El pago mixto ($${sumPaid.toFixed(2)}) es menor al total ($${total.toFixed(2)}).`);
            }
            const cashPart = normalizeMoney(validLines.filter(p => p.method === 'Efectivo').reduce((s, p) => s + p.amount, 0));
            const excess = normalizeMoney(sumPaid - total);
            if (excess > cashPart) {
                throw new Error('El excedente en pago mixto no puede superar el monto en efectivo.');
            }
            changeAmount = excess;
            cashReceived = cashPart > 0 ? cashPart : null;

            let cashAdjusted = false;
            for (const line of validLines) {
                let netAmount = line.amount;
                if (line.method === 'Efectivo' && excess > 0 && !cashAdjusted) {
                    netAmount = normalizeMoney(Math.max(line.amount - excess, 0));
                    cashAdjusted = true;
                }
                if (netAmount > 0) {
                    paymentRecords.push({ method: line.method, amount: netAmount });
                }
            }
        }
    } else if (paymentMethod === 'Crédito') {
        if (!customerRecord) {
            throw new Error('Para ventas a crédito / fiado debes seleccionar un cliente.');
        }
        const initialPay = Math.max(0, Math.min(total, normalizeMoney(cashReceived || 0)));
        creditBalance = normalizeMoney(Math.max(total - initialPay, 0));
        if (customerRecord.credit_limit > 0) {
            const nextBal = normalizeMoney((customerRecord.balance || 0) + creditBalance);
            if (nextBal > normalizeMoney(customerRecord.credit_limit)) {
                throw new Error(`Esta venta excede el límite de crédito de ${customerRecord.name} ($${Number(customerRecord.credit_limit).toFixed(2)}).`);
            }
        }
        cashReceived = initialPay > 0 ? initialPay : null;
        changeAmount = 0;
        if (initialPay > 0) {
            paymentRecords.push({ method: 'Efectivo', amount: initialPay });
        }
    }

    const customerName = String(saleData.customer_name || '').trim() || (customerRecord ? customerRecord.name : 'Público general');
    const customerPhone = String(saleData.customer_phone || '').trim() || (customerRecord ? (customerRecord.phone || '') : '');
    const note = String(saleData.note || '').trim();
    const activeShift = db.prepare(`SELECT id FROM cash_shifts WHERE status = 'Abierto' ORDER BY id DESC LIMIT 1`).get();
    const shiftId = activeShift ? activeShift.id : null;

    const transaction = db.transaction(() => {
        const folio = getNextSaleFolio(dayjs(now));
        const info = db.prepare(`
            INSERT INTO sales (
                folio, customer_name, customer_phone, customer_id, note, subtotal, discount, total,
                payment_method, cash_received, change_amount, credit_balance, shift_id, status, created_at, updated_at
            ) VALUES (
                @folio, @customer_name, @customer_phone, @customer_id, @note, @subtotal, @discount, @total,
                @payment_method, @cash_received, @change_amount, @credit_balance, @shift_id, @status, @created_at, @updated_at
            )
        `).run({
            folio,
            customer_name: customerName,
            customer_phone: customerPhone,
            customer_id: customerId,
            note,
            subtotal,
            discount,
            total,
            payment_method: paymentMethod,
            cash_received: cashReceived,
            change_amount: changeAmount,
            credit_balance: creditBalance,
            shift_id: shiftId,
            status: 'Completada',
            created_at: now,
            updated_at: now
        });

        const saleId = info.lastInsertRowid;

        const insertPayment = db.prepare(`
            INSERT INTO sale_payments (sale_id, method, amount, created_at)
            VALUES (?, ?, ?, ?)
        `);
        for (const p of paymentRecords) {
            insertPayment.run(saleId, p.method, p.amount, now);
        }

        if (customerId && creditBalance > 0) {
            db.prepare(`
                UPDATE customers
                SET balance = balance + ?, updated_at = ?
                WHERE id = ?
            `).run(creditBalance, now, customerId);
        }

        const insertItem = db.prepare(`
            INSERT INTO sale_items (sale_id, description, quantity, unit_price, discount, line_total, product_id, order_id, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const item of items) {
            insertItem.run(
                saleId,
                item.description,
                item.quantity,
                item.unit_price,
                item.discount,
                item.line_total,
                item.product_id,
                item.order_id,
                now
            );

            if (item.product_id) {
                db.prepare(`
                    INSERT INTO inventory_movements (product_id, type, quantity, concept, created_at)
                    VALUES (?, 'Salida', ?, ?, ?)
                `).run(item.product_id, item.quantity, `Venta Folio ${folio}`, now);

                db.prepare(`
                    UPDATE inventory
                    SET stock = stock - ?,
                        updated_at = ?
                    WHERE id = ?
                `).run(item.quantity, now, item.product_id);
            }

            if (item.order_id) {
                const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(item.order_id);
                if (order) {
                    const currentBalance = Math.max(normalizeMoney(order.total_cost) - normalizeMoney(order.advance_payment), 0);
                    const appliedAmount = currentBalance > 0 ? Math.min(item.line_total, currentBalance) : item.line_total;
                    if (appliedAmount > 0) {
                        db.prepare(`
                            INSERT INTO order_payments (order_id, amount, note, created_at)
                            VALUES (?, ?, ?, ?)
                        `).run(order.id, appliedAmount, `Pago en Caja [Cobrado en Venta ${folio}]`, now);

                        const totalPaid = normalizeMoney(db.prepare(`
                            SELECT COALESCE(SUM(amount), 0) AS total_paid
                            FROM order_payments
                            WHERE order_id = ?
                        `).get(order.id)?.total_paid || 0);
                        const nextBalance = Math.max(normalizeMoney(order.total_cost) - totalPaid, 0);

                        db.prepare(`
                            UPDATE orders
                            SET advance_payment = ?, remaining_balance = ?, updated_at = ?
                            WHERE id = ?
                        `).run(totalPaid, nextBalance, now, order.id);
                    }

                    if (item.deliver_order && order.status !== 'Entregado') {
                        const warrantyDays = Number(order.warranty_days ?? 30) || 30;
                        const warrantyUntil = dayjs(now).add(warrantyDays, 'day').toISOString();
                        db.prepare(`
                            UPDATE orders
                            SET status = 'Entregado',
                                delivered_at = ?,
                                warranty_activated_at = COALESCE(warranty_activated_at, ?),
                                warranty_until = COALESCE(warranty_until, ?),
                                warranty_needs_update = 0,
                                updated_at = ?
                            WHERE id = ?
                        `).run(now, now, warrantyUntil, now, order.id);
                    }
                }
            }
        }

        return saleId;
    });

    const saleId = transaction();
    return getSaleById(saleId);
}

function cancelSale(id, reason, options = {}) {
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

    const restock = options?.restock !== false;
    const now = dayjs().toISOString();

    const transaction = db.transaction(() => {
        if (restock) {
            const getReturnedForSaleItem = db.prepare(`
                SELECT COALESCE(SUM(sri.quantity), 0) AS qty
                FROM sale_return_items sri
                JOIN sale_returns sr ON sr.id = sri.return_id
                WHERE sr.sale_id = ? AND sri.sale_item_id = ?
            `);

            for (const item of sale.items || []) {
                if (!item.product_id) continue;
                const alreadyReturned = normalizeQuantity(getReturnedForSaleItem.get(sale.id, item.id)?.qty || 0);
                const toRestore = normalizeQuantity(Math.max(item.quantity - alreadyReturned, 0));
                if (toRestore <= 0) continue;

                db.prepare(`
                    INSERT INTO inventory_movements (product_id, type, quantity, concept, created_at)
                    VALUES (?, 'Entrada', ?, ?, ?)
                `).run(item.product_id, toRestore, `Cancelación Venta ${sale.folio}`, now);

                db.prepare(`
                    UPDATE inventory
                    SET stock = stock + ?,
                        updated_at = ?
                    WHERE id = ?
                `).run(toRestore, now, item.product_id);
            }
        }

        if (sale.customer_id && normalizeMoney(sale.credit_balance) > 0) {
            db.prepare(`
                UPDATE customers
                SET balance = MAX(balance - ?, 0),
                    updated_at = ?
                WHERE id = ?
            `).run(normalizeMoney(sale.credit_balance), now, sale.customer_id);
        }

        db.prepare(`
            UPDATE sales
            SET status = 'Cancelada',
                cancellation_reason = ?,
                cancelled_at = ?,
                credit_balance = 0,
                updated_at = ?
            WHERE id = ?
        `).run(cancellationReason, now, now, id);
    });

    transaction();
    return getSaleById(id);
}

function createSaleReturn(saleId, payload = {}) {
    const db = getDb();
    const sale = getSaleById(saleId);
    if (!sale) throw new Error('Venta no encontrada.');
    if (sale.status === 'Cancelada') {
        throw new Error('No se pueden hacer devoluciones sobre una venta cancelada.');
    }

    const requested = Array.isArray(payload.items) ? payload.items : [];
    if (requested.length === 0) {
        throw new Error('Selecciona al menos un artículo para devolver.');
    }

    const reason = String(payload.reason || '').trim() || 'Devolución en mostrador';
    const restock = payload.restock !== false;
    const now = dayjs().toISOString();

    const getAlreadyReturned = db.prepare(`
        SELECT COALESCE(SUM(sri.quantity), 0) AS qty
        FROM sale_return_items sri
        JOIN sale_returns sr ON sr.id = sri.return_id
        WHERE sr.sale_id = ? AND sri.sale_item_id = ?
    `);

    const normalizedReturnItems = [];
    let totalRefund = 0;

    for (const reqItem of requested) {
        const saleItemId = Number(reqItem.sale_item_id);
        const qty = normalizeQuantity(reqItem.quantity);
        if (!saleItemId || qty <= 0) continue;

        const saleItem = (sale.items || []).find(i => i.id === saleItemId);
        if (!saleItem) {
            throw new Error('Uno de los artículos seleccionados no pertenece a la venta.');
        }

        const alreadyReturned = normalizeQuantity(getAlreadyReturned.get(sale.id, saleItem.id)?.qty || 0);
        const available = normalizeQuantity(Math.max(saleItem.quantity - alreadyReturned, 0));
        if (qty > available) {
            throw new Error(`Cantidad a devolver de "${saleItem.description}" excede lo disponible (${available}).`);
        }

        const effectiveUnitPrice = saleItem.quantity > 0
            ? normalizeMoney(saleItem.line_total / saleItem.quantity)
            : normalizeMoney(saleItem.unit_price);
        const lineTotal = normalizeMoney(qty * effectiveUnitPrice);
        totalRefund = normalizeMoney(totalRefund + lineTotal);

        normalizedReturnItems.push({
            sale_item_id: saleItem.id,
            product_id: saleItem.product_id || null,
            description: saleItem.description,
            quantity: qty,
            unit_price: effectiveUnitPrice,
            line_total: lineTotal
        });
    }

    if (normalizedReturnItems.length === 0 || totalRefund <= 0) {
        throw new Error('Indica cantidades válidas mayores a cero para devolver.');
    }

    const returnFolio = `DEV-${sale.folio}-${dayjs().format('HHmmss')}`;

    const transaction = db.transaction(() => {
        const info = db.prepare(`
            INSERT INTO sale_returns (sale_id, folio, total_refund, reason, restock, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(sale.id, returnFolio, totalRefund, reason, restock ? 1 : 0, now);

        const returnId = info.lastInsertRowid;
        const insertItem = db.prepare(`
            INSERT INTO sale_return_items (return_id, sale_item_id, product_id, description, quantity, unit_price, line_total)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);

        for (const item of normalizedReturnItems) {
            insertItem.run(returnId, item.sale_item_id, item.product_id, item.description, item.quantity, item.unit_price, item.line_total);

            if (restock && item.product_id) {
                db.prepare(`
                    INSERT INTO inventory_movements (product_id, type, quantity, concept, created_at)
                    VALUES (?, 'Entrada', ?, ?, ?)
                `).run(item.product_id, item.quantity, `Devolución ${sale.folio}`, now);

                db.prepare(`
                    UPDATE inventory
                    SET stock = stock + ?,
                        updated_at = ?
                    WHERE id = ?
                `).run(item.quantity, now, item.product_id);
            }
        }

        if (sale.customer_id && normalizeMoney(sale.credit_balance) > 0) {
            const creditReduction = Math.min(totalRefund, normalizeMoney(sale.credit_balance));
            db.prepare(`
                UPDATE sales
                SET credit_balance = MAX(credit_balance - ?, 0), updated_at = ?
                WHERE id = ?
            `).run(creditReduction, now, sale.id);

            db.prepare(`
                UPDATE customers
                SET balance = MAX(balance - ?, 0), updated_at = ?
                WHERE id = ?
            `).run(creditReduction, now, sale.customer_id);
        }
    });

    transaction();
    return getSaleById(sale.id);
}

function generateThermalTicketHtml(sale, widthMm = 80) {
    const saleWithItems = sale?.items ? sale : getSaleById(sale?.id);
    if (!saleWithItems) throw new Error('Sale not found');

    const appSettings = getAppSettings();
    const wMm = Number(widthMm) === 58 ? 58 : 80;
    const widthCss = `${wMm}mm`;

    const rowsHtml = (saleWithItems.items || []).map(item => {
        const discountLine = normalizeMoney(item.discount) > 0
            ? `<div style="font-size:10px;color:#333;">Desc: -$${formatMoney(item.discount)}</div>`
            : '';
        return `
            <tr>
                <td style="padding:3px 0;vertical-align:top;">
                    <div style="font-weight:700;">${escapeHtml(item.description)}</div>
                    <div style="font-size:11px;">${item.quantity} x $${formatMoney(item.unit_price)}</div>
                    ${discountLine}
                </td>
                <td style="padding:3px 0;text-align:right;vertical-align:top;font-weight:700;white-space:nowrap;">
                    $${formatMoney(item.line_total)}
                </td>
            </tr>
        `;
    }).join('');

    const paymentsHtml = (saleWithItems.payments && saleWithItems.payments.length > 0)
        ? saleWithItems.payments.map(p => `
            <div class="row"><span>${escapeHtml(p.method)}:</span><span>$${formatMoney(p.amount)}</span></div>
        `).join('')
        : `<div class="row"><span>Método:</span><span>${escapeHtml(saleWithItems.payment_method)}</span></div>`;

    return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Ticket ${escapeHtml(saleWithItems.folio)}</title>
<style>
  @page { size: ${widthCss} auto; margin: 2mm; }
  body {
    font-family: 'Courier New', Courier, monospace;
    width: ${widthCss};
    max-width: ${widthCss};
    margin: 0 auto;
    padding: 4px 6px;
    color: #000;
    font-size: ${wMm === 58 ? '11px' : '12px'};
    line-height: 1.3;
    box-sizing: border-box;
  }
  .center { text-align: center; }
  .bold { font-weight: 700; }
  .sep { border-top: 1px dashed #000; margin: 6px 0; }
  .row { display: flex; justify-content: space-between; gap: 6px; }
  table { width: 100%; border-collapse: collapse; }
</style>
</head>
<body>
  <div class="center">
    <div class="bold" style="font-size:${wMm === 58 ? '14px' : '16px'};">${escapeHtml(appSettings.business_name)}</div>
    ${appSettings.business_address ? `<div>${escapeHtml(appSettings.business_address)}</div>` : ''}
    ${appSettings.business_phone ? `<div>Tel: ${escapeHtml(appSettings.business_phone)}</div>` : ''}
  </div>
  <div class="sep"></div>
  <div><strong>Folio:</strong> ${escapeHtml(saleWithItems.folio)}</div>
  <div><strong>Fecha:</strong> ${dayjs(saleWithItems.created_at).format('DD/MM/YYYY HH:mm')}</div>
  <div><strong>Cliente:</strong> ${escapeHtml(saleWithItems.customer_name || 'Público general')}</div>
  ${saleWithItems.status === 'Cancelada' ? `<div class="bold" style="margin-top:4px;">*** VENTA CANCELADA ***</div>` : ''}
  <div class="sep"></div>
  <table>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="sep"></div>
  <div class="row"><span>Subtotal:</span><span>$${formatMoney(saleWithItems.subtotal)}</span></div>
  ${normalizeMoney(saleWithItems.discount) > 0 ? `<div class="row"><span>Descuento:</span><span>-$${formatMoney(saleWithItems.discount)}</span></div>` : ''}
  <div class="row bold" style="font-size:${wMm === 58 ? '14px' : '16px'};margin:3px 0;">
    <span>TOTAL:</span><span>$${formatMoney(saleWithItems.total)}</span>
  </div>
  <div class="sep"></div>
  ${paymentsHtml}
  ${saleWithItems.cash_received != null ? `<div class="row"><span>Recibido:</span><span>$${formatMoney(saleWithItems.cash_received)}</span></div>` : ''}
  ${saleWithItems.change_amount != null ? `<div class="row bold"><span>Cambio:</span><span>$${formatMoney(saleWithItems.change_amount)}</span></div>` : ''}
  ${normalizeMoney(saleWithItems.credit_balance) > 0 ? `<div class="row bold"><span>Saldo a crédito:</span><span>$${formatMoney(saleWithItems.credit_balance)}</span></div>` : ''}
  ${saleWithItems.note ? `<div class="sep"></div><div>Nota: ${escapeHtml(saleWithItems.note)}</div>` : ''}
  <div class="sep"></div>
  <div class="center" style="font-size:10px;">
    ${escapeHtml(appSettings.pdf_footer_msg || '¡Gracias por su compra!')}
  </div>
</body>
</html>`;
}

async function generateSaleTicket(sale, options = {}) {
    const saleWithItems = sale?.items ? sale : getSaleById(sale?.id);
    if (!saleWithItems) {
        throw new Error('Sale not found');
    }

    const appSettings = getAppSettings();
    const format = options.format || appSettings.ticket_format || 'a4';

    if (format === 'thermal58' || format === 'thermal80') {
        return new Promise((resolve, reject) => {
            try {
                const pageWidth = format === 'thermal58' ? 164 : 226;
                const estHeight = Math.max(360, 230 + (saleWithItems.items?.length || 1) * 32);
                const pdfsDir = getPdfsDir();
                const filePath = path.join(pdfsDir, `Ticket_${saleWithItems.folio}_${format}.pdf`);
                const doc = new PDFDocument({ margin: 10, size: [pageWidth, estHeight] });
                const stream = fs.createWriteStream(filePath);
                doc.pipe(stream);

                doc.font('Helvetica-Bold').fontSize(11).text(appSettings.business_name || 'FlashFix', { align: 'center' });
                if (appSettings.business_address) {
                    doc.font('Helvetica').fontSize(7.5).text(appSettings.business_address, { align: 'center' });
                }
                if (appSettings.business_phone) {
                    doc.font('Helvetica').fontSize(7.5).text(`Tel: ${appSettings.business_phone}`, { align: 'center' });
                }
                doc.moveDown(0.4);
                doc.font('Helvetica').fontSize(8).text('----------------------------------------', { align: 'center' });
                doc.text(`Folio: ${saleWithItems.folio}`);
                doc.text(`Fecha: ${dayjs(saleWithItems.created_at).format('DD/MM/YY HH:mm')}`);
                doc.text(`Cliente: ${saleWithItems.customer_name || 'Público general'}`);
                doc.text('----------------------------------------', { align: 'center' });

                (saleWithItems.items || []).forEach(item => {
                    doc.font('Helvetica-Bold').fontSize(8).text(item.description);
                    doc.font('Helvetica').fontSize(7.5).text(
                        `  ${item.quantity} x $${formatMoney(item.unit_price)}   =   $${formatMoney(item.line_total)}`
                    );
                });

                doc.font('Helvetica').fontSize(8).text('----------------------------------------', { align: 'center' });
                doc.text(`Subtotal: $${formatMoney(saleWithItems.subtotal)}`, { align: 'right' });
                if (normalizeMoney(saleWithItems.discount) > 0) {
                    doc.text(`Descuento: -$${formatMoney(saleWithItems.discount)}`, { align: 'right' });
                }
                doc.font('Helvetica-Bold').fontSize(10).text(`TOTAL: $${formatMoney(saleWithItems.total)}`, { align: 'right' });
                doc.font('Helvetica').fontSize(7.5).text(`Pago: ${saleWithItems.payment_method}`);
                if (saleWithItems.cash_received != null) {
                    doc.text(`Recibido: $${formatMoney(saleWithItems.cash_received)}  Cambio: $${formatMoney(saleWithItems.change_amount || 0)}`);
                }
                doc.moveDown(0.5);
                doc.fontSize(7).text(appSettings.pdf_footer_msg || '¡Gracias por su compra!', { align: 'center' });

                doc.end();
                stream.on('finish', () => resolve(filePath));
                stream.on('error', reject);
            } catch (err) {
                reject(err);
            }
        });
    }

    return new Promise((resolve, reject) => {
        try {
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

            if (saleWithItems.payments && saleWithItems.payments.length > 1) {
                saleWithItems.payments.forEach(p => {
                    summaryLines.push({ label: `Pago ${p.method}`, value: `$${formatMoney(p.amount)}` });
                });
            }

            if (saleWithItems.payment_method === 'Efectivo' || saleWithItems.cash_received != null) {
                summaryLines.push(
                    { label: 'Recibido', value: `$${formatMoney(saleWithItems.cash_received)}` },
                    { label: 'Cambio', value: `$${formatMoney(saleWithItems.change_amount || 0)}`, valueColor: PDF_THEME.success }
                );
            }

            if (normalizeMoney(saleWithItems.credit_balance) > 0) {
                summaryLines.push({ label: 'Saldo crédito', value: `$${formatMoney(saleWithItems.credit_balance)}`, valueColor: PDF_THEME.danger });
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
    createSaleReturn,
    generateThermalTicketHtml,
    generateSaleTicket,
    updateSaleNote
};
