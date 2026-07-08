const fs = require('fs');
const path = require('path');
const { getDb } = require('./database');
const { getDataPath } = require('./files.service');

function normalizeMoney(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return 0;
    return Math.round(amount * 100) / 100;
}

function getMaintenanceCounts() {
    const db = getDb();
    const orderCount = db.prepare('SELECT COUNT(*) AS count FROM orders').get()?.count || 0;
    const saleCount = db.prepare('SELECT COUNT(*) AS count FROM sales').get()?.count || 0;
    const productCount = db.prepare('SELECT COUNT(*) AS count FROM inventory').get()?.count || 0;
    return { orders: orderCount, sales: saleCount, inventory: productCount };
}

function clearOrdersAndSalesData() {
    const db = getDb();
    const dataPath = getDataPath();
    const evidenceDir = dataPath ? path.join(dataPath, 'evidencias') : null;
    const pdfsDir = dataPath ? path.join(dataPath, 'pdfs') : null;

    const orders = db.prepare('SELECT folio FROM orders').all();
    const transaction = db.transaction(() => {
        db.prepare('DELETE FROM sale_items').run();
        db.prepare('DELETE FROM sales').run();
        db.prepare('DELETE FROM order_payments').run();
        db.prepare('DELETE FROM evidence_photos').run();
        db.prepare('DELETE FROM evidence_sessions').run();
        db.prepare('DELETE FROM orders').run();
        db.prepare('DELETE FROM inventory_movements').run();
        db.prepare('DELETE FROM inventory').run();

        db.prepare("DELETE FROM sqlite_sequence WHERE name IN ('sales', 'sale_items', 'orders', 'order_payments', 'evidence_photos', 'evidence_sessions', 'inventory', 'inventory_movements')").run();
    });

    transaction();

    for (const order of orders) {
        try {
            const folio = String(order.folio || '').trim();
            if (folio && dataPath) {
                const evidencePath = path.join(evidenceDir, folio);
                if (fs.existsSync(evidencePath)) {
                    fs.rmSync(evidencePath, { recursive: true, force: true });
                }
            }
        } catch (error) {
            // Ignore per-order cleanup failures; database data has already been cleared.
        }
    }

    if (pdfsDir && fs.existsSync(pdfsDir)) {
        for (const fileName of fs.readdirSync(pdfsDir)) {
            const filePath = path.join(pdfsDir, fileName);
            try {
                fs.rmSync(filePath, { recursive: true, force: true });
            } catch (error) {
                // Ignore file cleanup failures.
            }
        }
    }

    return getMaintenanceCounts();
}

module.exports = {
    getMaintenanceCounts,
    clearOrdersAndSalesData
};
