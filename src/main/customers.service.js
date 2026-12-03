const dayjs = require('dayjs');
const { getDb } = require('./database');

function normalizeMoney(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return 0;
    return Math.round(amount * 100) / 100;
}

function listCustomers(filters = {}) {
    const db = getDb();
    let query = 'SELECT * FROM customers WHERE 1=1';
    const params = {};

    if (filters.search) {
        const search = String(filters.search).trim();
        query += ' AND (name LIKE @search OR phone LIKE @search OR notes LIKE @search)';
        params.search = `%${search}%`;
    }

    if (filters.onlyWithBalance === true || filters.onlyWithBalance === '1' || filters.onlyWithBalance === 'true') {
        query += ' AND balance > 0';
    }

    query += ' ORDER BY balance DESC, name ASC';
    return db.prepare(query).all(params);
}

function getCustomerById(id) {
    const db = getDb();
    const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
    if (!customer) return null;

    customer.payments = db.prepare(`
        SELECT *
        FROM customer_payments
        WHERE customer_id = ?
        ORDER BY datetime(created_at) DESC, id DESC
        LIMIT 100
    `).all(id);

    customer.credit_sales = db.prepare(`
        SELECT id, folio, total, credit_balance, status, created_at
        FROM sales
        WHERE customer_id = ? AND credit_balance > 0 AND status != 'Cancelada'
        ORDER BY datetime(created_at) ASC, id ASC
    `).all(id);

    return customer;
}

function createCustomer(data = {}) {
    const db = getDb();
    const now = dayjs().toISOString();
    const name = String(data.name || '').trim();
    if (!name) {
        throw new Error('El nombre del cliente es obligatorio.');
    }

    const phone = String(data.phone || '').trim();
    const creditLimit = Math.max(0, normalizeMoney(data.credit_limit || 0));
    const notes = String(data.notes || '').trim();

    const info = db.prepare(`
        INSERT INTO customers (name, phone, credit_limit, balance, notes, created_at, updated_at)
        VALUES (?, ?, ?, 0, ?, ?, ?)
    `).run(name, phone, creditLimit, notes, now, now);

    return getCustomerById(info.lastInsertRowid);
}

function updateCustomer(id, data = {}) {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
    if (!existing) {
        throw new Error('Cliente no encontrado.');
    }

    const name = String(data.name !== undefined ? data.name : existing.name).trim();
    if (!name) {
        throw new Error('El nombre del cliente es obligatorio.');
    }

    const phone = String(data.phone !== undefined ? data.phone : (existing.phone || '')).trim();
    const creditLimit = data.credit_limit !== undefined
        ? Math.max(0, normalizeMoney(data.credit_limit))
        : normalizeMoney(existing.credit_limit);
    const notes = String(data.notes !== undefined ? data.notes : (existing.notes || '')).trim();
    const now = dayjs().toISOString();

    db.prepare(`
        UPDATE customers
        SET name = ?, phone = ?, credit_limit = ?, notes = ?, updated_at = ?
        WHERE id = ?
    `).run(name, phone, creditLimit, notes, now, id);

    return getCustomerById(id);
}

function deleteCustomer(id) {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
    if (!existing) {
        throw new Error('Cliente no encontrado.');
    }
    if (normalizeMoney(existing.balance) > 0) {
        throw new Error('No se puede eliminar un cliente con saldo pendiente.');
    }
    db.prepare('DELETE FROM customers WHERE id = ?').run(id);
    return true;
}

function addCustomerPayment(customerId, payload = {}) {
    const db = getDb();
    const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(customerId);
    if (!customer) {
        throw new Error('Cliente no encontrado.');
    }

    const amount = normalizeMoney(payload.amount);
    if (amount <= 0) {
        throw new Error('El monto del abono debe ser mayor a cero.');
    }

    const currentBalance = normalizeMoney(customer.balance);
    if (currentBalance <= 0) {
        throw new Error('Este cliente no tiene saldo pendiente.');
    }
    if (amount > currentBalance) {
        throw new Error(`El abono ($${amount.toFixed(2)}) excede el saldo pendiente ($${currentBalance.toFixed(2)}).`);
    }

    const method = ['Efectivo', 'Tarjeta', 'Transferencia'].includes(String(payload.method || '').trim())
        ? String(payload.method).trim()
        : 'Efectivo';
    const note = String(payload.note || '').trim() || 'Abono a cuenta';
    const saleId = payload.sale_id ? Number(payload.sale_id) : null;
    const now = dayjs().toISOString();

    const transaction = db.transaction(() => {
        db.prepare(`
            INSERT INTO customer_payments (customer_id, sale_id, amount, method, note, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(customerId, saleId, amount, method, note, now);

        const nextBalance = Math.max(normalizeMoney(currentBalance - amount), 0);
        db.prepare(`
            UPDATE customers
            SET balance = ?, updated_at = ?
            WHERE id = ?
        `).run(nextBalance, now, customerId);

        if (saleId) {
            const sale = db.prepare('SELECT id, credit_balance FROM sales WHERE id = ? AND customer_id = ?').get(saleId, customerId);
            if (sale) {
                const nextSaleBal = Math.max(normalizeMoney((sale.credit_balance || 0) - amount), 0);
                db.prepare('UPDATE sales SET credit_balance = ?, updated_at = ? WHERE id = ?').run(nextSaleBal, now, saleId);
            }
        } else {
            // Distribuir el abono en ventas a crédito pendientes más antiguas
            let remainingToApply = amount;
            const openSales = db.prepare(`
                SELECT id, credit_balance
                FROM sales
                WHERE customer_id = ? AND credit_balance > 0 AND status != 'Cancelada'
                ORDER BY datetime(created_at) ASC, id ASC
            `).all(customerId);
            for (const s of openSales) {
                if (remainingToApply <= 0) break;
                const sBal = normalizeMoney(s.credit_balance);
                const applied = Math.min(sBal, remainingToApply);
                const nextSBal = Math.max(normalizeMoney(sBal - applied), 0);
                db.prepare('UPDATE sales SET credit_balance = ?, updated_at = ? WHERE id = ?').run(nextSBal, now, s.id);
                remainingToApply = normalizeMoney(remainingToApply - applied);
            }
        }
    });

    transaction();
    return getCustomerById(customerId);
}

module.exports = {
    listCustomers,
    getCustomerById,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    addCustomerPayment
};
