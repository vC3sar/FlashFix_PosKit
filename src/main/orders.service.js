const { getDb } = require('./database');
const { nanoid } = require('nanoid');
const dayjs = require('dayjs');
const filesService = require('./files.service');

const LEGACY_DEFAULT_WARRANTY_TERMS = 'La garantía cubre únicamente el trabajo realizado y/o la refacción instalada, siempre que el equipo no presente golpes, humedad, manipulación externa, software modificado o daños ajenos a la reparación realizada.';
const IMPROVED_DEFAULT_WARRANTY_TERMS = 'La garantía cubre únicamente el trabajo realizado y/o la refacción instalada por ReparaCell Cabada, siempre que la falla esté directamente relacionada con el servicio efectuado.\n\nNo cubre daños o fallas por golpes, caídas, presión, humedad, líquidos, sulfatación, sobrecalentamiento, uso de cargadores o accesorios genéricos/dañados, variaciones eléctricas, manipulación por terceros, apertura del equipo, reparaciones externas, software modificado, bloqueos de cuentas, virus, apps instaladas por el cliente, mal uso, desgaste, daños ocultos, fallas internas no detectables, fallas no reportadas o problemas ajenos a la reparación.\n\nEn equipos mojados, golpeados, previamente manipulados o reparados por terceros, no se garantiza el funcionamiento total, ya que pueden aparecer fallas posteriores aunque el servicio solicitado haya sido realizado correctamente.\n\nToda garantía queda sujeta a revisión técnica y se invalida si el equipo presenta señales de mal uso, daño físico, humedad, apertura, manipulación externa o alteraciones posteriores al servicio.';

function normalizePhone(value) {
    return String(value || '').replace(/\D/g, '');
}

function normalizeMoney(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) {
        return 0;
    }
    return Math.round(amount * 100) / 100;
}

function calculateRemainingBalance(totalCost, paidAmount) {
    return Math.max(normalizeMoney(totalCost) - normalizeMoney(paidAmount), 0);
}

function createOrder(orderData) {
    const db = getDb();
    
    const folio = 'F-' + nanoid(6).toUpperCase();
    const now = dayjs().toISOString();

    const insert = db.prepare(`
        INSERT INTO orders (
            folio, customer_name, customer_phone, device_brand, device_model, device_type, imei_serial,
            reported_issue, diagnosis, work_done, parts_used, total_cost, advance_payment, remaining_balance,
            status, received_at, warranty_days, warranty_terms, internal_notes, device_password, unlock_pattern, created_at, updated_at
        ) VALUES (
            @folio, @customer_name, @customer_phone, @device_brand, @device_model, @device_type, @imei_serial,
            @reported_issue, @diagnosis, @work_done, @parts_used, @total_cost, @advance_payment, @remaining_balance,
            @status, @received_at, @warranty_days, @warranty_terms, @internal_notes, @device_password, @unlock_pattern, @created_at, @updated_at
        )
    `);

    // Fetch default warranty terms if not provided
    let terms = orderData.warranty_terms;
    if (!terms) {
        const getTerms = db.prepare("SELECT value FROM settings WHERE key = 'default_warranty_terms'");
        terms = getTerms.get()?.value || '';
        if (!terms || terms === LEGACY_DEFAULT_WARRANTY_TERMS) {
            terms = IMPROVED_DEFAULT_WARRANTY_TERMS;
        }
    }

    const totalCost = normalizeMoney(orderData.total_cost || 0);
    const advancePayment = normalizeMoney(orderData.advance_payment || 0);

    const createOrderTransaction = db.transaction((data) => {
        const info = insert.run(data);

        if (data.advance_payment > 0) {
            db.prepare(`
                INSERT INTO order_payments (order_id, amount, note, created_at)
                VALUES (?, ?, ?, ?)
            `).run(info.lastInsertRowid, data.advance_payment, 'Anticipo inicial', now);
        }

        return info.lastInsertRowid;
    });

    const orderId = createOrderTransaction({
        folio: folio,
        customer_name: orderData.customer_name || '',
        customer_phone: (orderData.customer_phone || '').trim(),
        device_brand: orderData.device_brand || '',
        device_model: orderData.device_model || '',
        device_type: orderData.device_type || '',
        imei_serial: orderData.imei_serial || '',
        reported_issue: orderData.reported_issue || '',
        diagnosis: orderData.diagnosis || '',
        work_done: orderData.work_done || '',
        parts_used: orderData.parts_used || '',
        total_cost: totalCost,
        advance_payment: advancePayment,
        remaining_balance: calculateRemainingBalance(totalCost, advancePayment),
        status: orderData.status || 'Recibido',
        received_at: orderData.received_at || now,
        warranty_days: orderData.warranty_days || 30,
        warranty_terms: terms,
        internal_notes: String(orderData.internal_notes || '').trim(),
        device_password: String(orderData.device_password || ''),
        unlock_pattern: String(orderData.unlock_pattern || ''),
        created_at: now,
        updated_at: now
    });

    return getOrderById(orderId);
}

function updateOrder(id, orderData) {
    const db = getDb();
    const now = dayjs().toISOString();

    const currentOrder = getOrderById(id);
    if (!currentOrder) throw new Error('Order not found');

    const updateFields = [];
    const params = { id, updated_at: now };

    const allowedFields = [
        'customer_name', 'customer_phone', 'device_brand', 'device_model', 'device_type', 'imei_serial',
        'reported_issue', 'diagnosis', 'work_done', 'parts_used', 'total_cost', 'advance_payment', 'remaining_balance',
        'status', 'received_at', 'delivered_at', 'warranty_days', 'warranty_until', 'warranty_terms',
        'warranty_activated_at', 'warranty_needs_update', 'archived_at', 'trashed_at', 'trash_until',
        'internal_notes', 'device_password', 'unlock_pattern'
    ];

    for (const field of allowedFields) {
        if (orderData[field] !== undefined) {
            updateFields.push(`${field} = @${field}`);
            params[field] = field === 'customer_phone'
                ? String(orderData[field] || '').trim()
                : field === 'internal_notes'
                    ? String(orderData[field] || '').trim()
                    : orderData[field];
        }
    }

    if (orderData.total_cost !== undefined || orderData.advance_payment !== undefined) {
        const totalCost = orderData.total_cost !== undefined ? orderData.total_cost : currentOrder.total_cost;
        const advancePayment = orderData.advance_payment !== undefined ? orderData.advance_payment : currentOrder.advance_payment;
        params.remaining_balance = calculateRemainingBalance(totalCost, advancePayment);
        if (!updateFields.includes('remaining_balance = @remaining_balance')) {
            updateFields.push('remaining_balance = @remaining_balance');
        }
    }

    if (orderData.status !== undefined) {
        const nextStatus = orderData.status;
        const wasDelivered = currentOrder.status === 'Entregado';
        const hasPriorDelivery = Boolean(currentOrder.delivered_at || currentOrder.warranty_activated_at || currentOrder.warranty_until);

        if (nextStatus === 'Entregado' && currentOrder.status !== 'Entregado') {
            const deliveredAt = orderData.delivered_at || now;

            params.delivered_at = deliveredAt;
            if (!updateFields.includes('delivered_at = @delivered_at')) {
                updateFields.push('delivered_at = @delivered_at');
            }

            if (hasPriorDelivery) {
                params.warranty_needs_update = 1;
                if (!updateFields.includes('warranty_needs_update = @warranty_needs_update')) {
                    updateFields.push('warranty_needs_update = @warranty_needs_update');
                }
            } else {
                const warrantyDays = Number(orderData.warranty_days ?? currentOrder.warranty_days ?? 30) || 30;
                const activatedAt = deliveredAt;

                params.warranty_until = orderData.warranty_until || dayjs(deliveredAt).add(warrantyDays, 'day').toISOString();
                params.warranty_activated_at = orderData.warranty_activated_at || activatedAt;
                params.warranty_needs_update = 0;

                if (!updateFields.includes('warranty_until = @warranty_until')) {
                    updateFields.push('warranty_until = @warranty_until');
                }
                if (!updateFields.includes('warranty_activated_at = @warranty_activated_at')) {
                    updateFields.push('warranty_activated_at = @warranty_activated_at');
                }
                if (!updateFields.includes('warranty_needs_update = @warranty_needs_update')) {
                    updateFields.push('warranty_needs_update = @warranty_needs_update');
                }
            }
        } else if (wasDelivered && nextStatus !== 'Entregado') {
            params.warranty_needs_update = 1;
            if (!updateFields.includes('warranty_needs_update = @warranty_needs_update')) {
                updateFields.push('warranty_needs_update = @warranty_needs_update');
            }
        }
    }

    const deliveredAtWasUpdated = Object.prototype.hasOwnProperty.call(orderData, 'delivered_at');
    const deliveredAtChanged = deliveredAtWasUpdated && String(orderData.delivered_at || '') !== String(currentOrder.delivered_at || '');
    const shouldMarkWarrantyStale = deliveredAtChanged && currentOrder.status === 'Entregado';

    if (shouldMarkWarrantyStale && orderData.warranty_needs_update === undefined) {
        params.warranty_needs_update = 1;
        if (!updateFields.includes('warranty_needs_update = @warranty_needs_update')) {
            updateFields.push('warranty_needs_update = @warranty_needs_update');
        }
    }

    if (updateFields.length > 0) {
        const sql = `UPDATE orders SET ${updateFields.join(', ')}, updated_at = @updated_at WHERE id = @id`;
        db.prepare(sql).run(params);
    }

    return getOrderById(id);
}

function getOrderById(id) {
    const db = getDb();
    return db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
}

function getOrderByFolio(folio) {
    const db = getDb();
    return db.prepare('SELECT * FROM orders WHERE folio = ?').get(folio);
}

function listPaymentsForOrder(orderId) {
    const db = getDb();
    return db.prepare(`
        SELECT *
        FROM order_payments
        WHERE order_id = ?
        ORDER BY datetime(created_at) DESC, id DESC
    `).all(orderId);
}

function recalculateOrderPaymentTotals(orderId, now = dayjs().toISOString()) {
    const db = getDb();
    const currentOrder = getOrderById(orderId);
    if (!currentOrder) throw new Error('Order not found');

    const totalPaid = normalizeMoney(db.prepare(`
        SELECT COALESCE(SUM(amount), 0) AS total_paid
        FROM order_payments
        WHERE order_id = ?
    `).get(orderId)?.total_paid || 0);

    const nextBalance = calculateRemainingBalance(currentOrder.total_cost, totalPaid);
    db.prepare(`
        UPDATE orders
        SET advance_payment = ?, remaining_balance = ?, updated_at = ?
        WHERE id = ?
    `).run(totalPaid, nextBalance, now, orderId);

    return getOrderById(orderId);
}

function addPayment(orderId, paymentData = {}) {
    const db = getDb();
    const currentOrder = getOrderById(orderId);
    if (!currentOrder) throw new Error('Order not found');

    const amount = normalizeMoney(paymentData.amount);
    if (amount <= 0) {
        throw new Error('El abono debe ser mayor a cero.');
    }

    const currentBalance = calculateRemainingBalance(currentOrder.total_cost, currentOrder.advance_payment);
    if (currentBalance <= 0) {
        throw new Error('Esta orden ya está pagada.');
    }

    if (amount > currentBalance) {
        throw new Error(`El abono no puede ser mayor al saldo pendiente ($${currentBalance}).`);
    }

    const now = dayjs().toISOString();
    const note = String(paymentData.note || '').trim();

    const transaction = db.transaction(() => {
        db.prepare(`
            INSERT INTO order_payments (order_id, amount, note, created_at)
            VALUES (?, ?, ?, ?)
        `).run(orderId, amount, note, now);

        const nextAdvance = normalizeMoney((currentOrder.advance_payment || 0) + amount);
        const nextBalance = calculateRemainingBalance(currentOrder.total_cost, nextAdvance);

        db.prepare(`
            UPDATE orders
            SET advance_payment = ?, remaining_balance = ?, updated_at = ?
            WHERE id = ?
        `).run(nextAdvance, nextBalance, now, orderId);
    });

    transaction();
    return getOrderById(orderId);
}

function updatePayment(orderId, paymentId, paymentData = {}) {
    const db = getDb();
    const currentOrder = getOrderById(orderId);
    if (!currentOrder) throw new Error('Order not found');

    const currentPayment = db.prepare(`
        SELECT *
        FROM order_payments
        WHERE id = ? AND order_id = ?
    `).get(paymentId, orderId);
    if (!currentPayment) throw new Error('Payment not found');

    const amount = normalizeMoney(paymentData.amount);
    if (amount <= 0) {
        throw new Error('El abono debe ser mayor a cero.');
    }

    const paidByOtherPayments = normalizeMoney(db.prepare(`
        SELECT COALESCE(SUM(amount), 0) AS total_paid
        FROM order_payments
        WHERE order_id = ? AND id <> ?
    `).get(orderId, paymentId)?.total_paid || 0);

    const nextTotalPaid = normalizeMoney(paidByOtherPayments + amount);
    const totalCost = normalizeMoney(currentOrder.total_cost);
    if (nextTotalPaid > totalCost) {
        const maxAmount = calculateRemainingBalance(totalCost, paidByOtherPayments);
        throw new Error(`El abono no puede dejar pagos mayores al costo total. Máximo permitido: $${maxAmount}.`);
    }

    const now = dayjs().toISOString();
    const note = String(paymentData.note || '').trim();

    const transaction = db.transaction(() => {
        db.prepare(`
            UPDATE order_payments
            SET amount = ?, note = ?
            WHERE id = ? AND order_id = ?
        `).run(amount, note, paymentId, orderId);

        recalculateOrderPaymentTotals(orderId, now);
    });

    transaction();
    return getOrderById(orderId);
}

function payOffOrder(orderId) {
    const currentOrder = getOrderById(orderId);
    if (!currentOrder) throw new Error('Order not found');

    const currentBalance = calculateRemainingBalance(currentOrder.total_cost, currentOrder.advance_payment);
    if (currentBalance <= 0) {
        return currentOrder;
    }

    return addPayment(orderId, {
        amount: currentBalance,
        note: 'Liquidación de saldo'
    });
}

function listOrders(filters = {}) {
    const db = getDb();
    purgeExpiredTrash();

    let baseQuery = ' FROM orders WHERE 1=1';
    const params = {};

    if (filters.search) {
        const search = String(filters.search).trim();
        const searchDigits = normalizePhone(search);

        baseQuery += ` AND (
            folio LIKE @search OR 
            customer_phone LIKE @search OR 
            imei_serial LIKE @search OR 
            customer_name LIKE @search OR
            device_model LIKE @search`;

        if (searchDigits) {
            baseQuery += ` OR replace(replace(replace(replace(replace(customer_phone, ' ', ''), '-', ''), '(', ''), ')', ''), '+', '') LIKE @searchDigits`;
            params.searchDigits = '%' + searchDigits + '%';
        }

        baseQuery += `)`;
        params.search = '%' + search + '%';
    }

    if (filters.status) {
        baseQuery += ' AND status = @status';
        params.status = filters.status;
    }

    const lifecycle = String(filters.lifecycle || 'active').toLowerCase();
    if (lifecycle === 'active') {
        baseQuery += ' AND archived_at IS NULL AND trashed_at IS NULL';
    } else if (lifecycle === 'archived') {
        baseQuery += ' AND archived_at IS NOT NULL AND trashed_at IS NULL';
    } else if (lifecycle === 'trash') {
        baseQuery += ' AND trashed_at IS NOT NULL';
    }

    // Count total matches
    const totalResult = db.prepare('SELECT COUNT(*) as count' + baseQuery).get(params);
    const total = totalResult ? totalResult.count : 0;

    let sortColumn = 'datetime(created_at)';
    if (filters.sortBy === 'updated_at') {
        sortColumn = 'datetime(updated_at)';
    } else if (filters.sortBy === 'received_at') {
        sortColumn = 'datetime(received_at)';
    }

    let orderDirection = 'DESC';
    if (String(filters.sortOrder).toUpperCase() === 'ASC') {
        orderDirection = 'ASC';
    }

    let query = 'SELECT *' + baseQuery + ` ORDER BY ${sortColumn} ${orderDirection}, datetime(created_at) DESC LIMIT @limit OFFSET @offset`;
    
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

// Helper para calcular estado de garantía dinámicamente
function calculateWarrantyStatus(order) {
    if (order.status === 'Cancelado') return 'Cancelada';
    if (order.trashed_at) return 'Papelera';
    if (order.archived_at) return 'Archivada';
    if (order.status !== 'Entregado') return 'Sin garantía';
    if (Number(order.warranty_needs_update) === 1) return 'Actualizar garantía';
    if (!order.delivered_at || !order.warranty_until) return 'Sin garantía';
    
    const now = dayjs();
    const until = dayjs(order.warranty_until);
    
    if (now.isAfter(until)) {
        return 'Vencida';
    }
    return 'Vigente';
}

function deliverOrder(id) {
    const db = getDb();
    const currentOrder = getOrderById(id);
    if (!currentOrder) throw new Error('Order not found');

    const now = dayjs();
    const delivered_at = now.toISOString();
    const warranty_until = now.add(currentOrder.warranty_days || 30, 'day').toISOString();

    return updateOrder(id, {
        status: 'Entregado',
        delivered_at: delivered_at,
        warranty_until: warranty_until,
        warranty_activated_at: delivered_at,
        warranty_needs_update: 0
    });
}

function archiveOrder(id) {
    const currentOrder = getOrderById(id);
    if (!currentOrder) throw new Error('Order not found');

    return updateOrder(id, {
        archived_at: dayjs().toISOString(),
        trashed_at: null,
        trash_until: null
    });
}

function trashOrder(id) {
    const currentOrder = getOrderById(id);
    if (!currentOrder) throw new Error('Order not found');

    const now = dayjs();
    return updateOrder(id, {
        trashed_at: now.toISOString(),
        trash_until: now.add(30, 'day').toISOString(),
        archived_at: null
    });
}

function restoreOrder(id) {
    const currentOrder = getOrderById(id);
    if (!currentOrder) throw new Error('Order not found');

    return updateOrder(id, {
        archived_at: null,
        trashed_at: null,
        trash_until: null
    });
}

function refreshWarrantyForOrder(id) {
    const currentOrder = getOrderById(id);
    if (!currentOrder) throw new Error('Order not found');

    const now = dayjs();
    const deliveredAt = currentOrder.delivered_at || now.toISOString();
    const warrantyUntil = dayjs(deliveredAt).add(currentOrder.warranty_days || 30, 'day').toISOString();

    return updateOrder(id, {
        status: 'Entregado',
        delivered_at: deliveredAt,
        warranty_until: warrantyUntil,
        warranty_activated_at: deliveredAt,
        warranty_needs_update: 0
    });
}

function purgeExpiredTrash() {
    const db = getDb();
    const expiredOrders = db.prepare(`
        SELECT id, folio
        FROM orders
        WHERE trashed_at IS NOT NULL
          AND trash_until IS NOT NULL
          AND datetime(trash_until) <= datetime('now')
    `).all();

    for (const order of expiredOrders) {
        filesService.deleteOrderArtifacts(order.folio);
        db.prepare('DELETE FROM orders WHERE id = ?').run(order.id);
    }

    return expiredOrders.length;
}


module.exports = {
    createOrder,
    updateOrder,
    getOrderById,
    getOrderByFolio,
    listOrders,
    listPaymentsForOrder,
    addPayment,
    updatePayment,
    payOffOrder,
    deliverOrder,
    archiveOrder,
    trashOrder,
    restoreOrder,
    refreshWarrantyForOrder,
    purgeExpiredTrash,
    calculateWarrantyStatus
};
