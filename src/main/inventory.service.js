const dayjs = require('dayjs');
const { getDb } = require('./database');

function getNextProductCode() {
    const db = getDb();
    const prefix = 'P-';
    const latest = db.prepare(`
        SELECT code
        FROM inventory
        WHERE code LIKE ?
        ORDER BY code DESC
        LIMIT 1
    `).get(`${prefix}%`);

    let lastSeq = 0;
    if (latest?.code) {
        const seqStr = latest.code.slice(prefix.length);
        const parsed = parseInt(seqStr, 10);
        if (Number.isFinite(parsed)) {
            lastSeq = parsed;
        }
    }
    return `${prefix}${String(lastSeq + 1).padStart(4, '0')}`;
}

function listProducts(filters = {}) {
    const db = getDb();
    let query = 'SELECT * FROM inventory WHERE 1=1';
    const params = {};

    if (filters.search) {
        const search = String(filters.search).trim();
        query += ` AND (
            code LIKE @search OR
            name LIKE @search OR
            description LIKE @search OR
            location LIKE @search
        )`;
        params.search = `%${search}%`;
    }

    if (filters.category) {
        query += ' AND category = @category';
        params.category = String(filters.category).trim();
    }

    if (filters.stockAlert) {
        if (filters.stockAlert === 'low') {
            // Bajo stock pero con existencias
            query += ' AND stock <= min_stock AND stock > 0';
        } else if (filters.stockAlert === 'out') {
            // Sin existencias
            query += ' AND stock = 0';
        } else if (filters.stockAlert === 'alert') {
            // Cualquiera de los dos casos de alerta
            query += ' AND stock <= min_stock';
        }
    }

    query += ' ORDER BY name ASC';
    return db.prepare(query).all(params);
}

function getProductById(id) {
    const db = getDb();
    return db.prepare('SELECT * FROM inventory WHERE id = ?').get(id);
}

function getProductByCode(code) {
    const db = getDb();
    return db.prepare('SELECT * FROM inventory WHERE code = ?').get(String(code).trim());
}

function createProduct(productData = {}) {
    const db = getDb();
    const now = dayjs().toISOString();

    const name = String(productData.name || '').trim();
    if (!name) {
        throw new Error('El nombre del producto es obligatorio.');
    }

    const category = String(productData.category || 'Otros').trim();
    const description = String(productData.description || '').trim();
    const location = String(productData.location || '').trim();

    const stock = Math.max(0, Number(productData.stock) || 0);
    const minStock = Math.max(0, Number(productData.min_stock) || 0);
    const costPrice = Math.max(0, Number(productData.cost_price) || 0);
    const salePrice = Math.max(0, Number(productData.sale_price) || 0);
    const wholesalePrice = Math.max(0, Number(productData.wholesale_price) || 0);
    const wholesaleMinQty = Math.max(0, Number(productData.wholesale_min_qty) || 0);

    const transaction = db.transaction(() => {
        let code = String(productData.code || '').trim();
        if (!code) {
            code = getNextProductCode();
        } else {
            // Verificar si el código ya existe
            const existing = db.prepare('SELECT id FROM inventory WHERE code = ?').get(code);
            if (existing) {
                throw new Error(`El código o SKU "${code}" ya está registrado.`);
            }
        }

        const info = db.prepare(`
            INSERT INTO inventory (
                code, name, description, category, stock, min_stock, cost_price, sale_price, wholesale_price, wholesale_min_qty, location, created_at, updated_at
            ) VALUES (
                @code, @name, @description, @category, @stock, @min_stock, @cost_price, @sale_price, @wholesale_price, @wholesale_min_qty, @location, @created_at, @updated_at
            )
        `).run({
            code,
            name,
            description,
            category,
            stock,
            min_stock: minStock,
            cost_price: costPrice,
            sale_price: salePrice,
            wholesale_price: wholesalePrice,
            wholesale_min_qty: wholesaleMinQty,
            location,
            created_at: now,
            updated_at: now
        });

        const productId = info.lastInsertRowid;

        // Registrar movimiento inicial si hay existencias
        if (stock > 0) {
            db.prepare(`
                INSERT INTO inventory_movements (product_id, type, quantity, concept, created_at)
                VALUES (?, 'Entrada', ?, 'Inventario inicial', ?)
            `).run(productId, stock, now);
        }

        return productId;
    });

    const id = transaction();
    return getProductById(id);
}

function updateProduct(id, productData = {}) {
    const db = getDb();
    const now = dayjs().toISOString();
    
    const oldProduct = getProductById(id);
    if (!oldProduct) {
        throw new Error('Producto no encontrado.');
    }

    const name = String(productData.name || '').trim();
    if (!name) {
        throw new Error('El nombre del producto es obligatorio.');
    }

    const code = String(productData.code || '').trim();
    if (code && code !== oldProduct.code) {
        const existing = db.prepare('SELECT id FROM inventory WHERE code = ? AND id != ?').get(code, id);
        if (existing) {
            throw new Error(`El código o SKU "${code}" ya está registrado por otro producto.`);
        }
    }

    const category = String(productData.category || 'Otros').trim();
    const description = String(productData.description || '').trim();
    const location = String(productData.location || '').trim();
    const minStock = Math.max(0, Number(productData.min_stock) || 0);
    const costPrice = Math.max(0, Number(productData.cost_price) || 0);
    const salePrice = Math.max(0, Number(productData.sale_price) || 0);
    const wholesalePrice = Math.max(0, Number(productData.wholesale_price) || 0);
    const wholesaleMinQty = Math.max(0, Number(productData.wholesale_min_qty) || 0);
    
    // El stock se maneja con movimientos, pero si viene un ajuste directo:
    const newStock = Math.max(0, Number(productData.stock) || 0);
    const stockDiff = newStock - oldProduct.stock;

    const transaction = db.transaction(() => {
        db.prepare(`
            UPDATE inventory
            SET code = @code,
                name = @name,
                description = @description,
                category = @category,
                min_stock = @min_stock,
                cost_price = @cost_price,
                sale_price = @sale_price,
                wholesale_price = @wholesale_price,
                wholesale_min_qty = @wholesale_min_qty,
                location = @location,
                updated_at = @updated_at
            WHERE id = @id
        `).run({
            id,
            code: code || oldProduct.code,
            name,
            description,
            category,
            min_stock: minStock,
            cost_price: costPrice,
            sale_price: salePrice,
            wholesale_price: wholesalePrice,
            wholesale_min_qty: wholesaleMinQty,
            location,
            updated_at: now
        });

        // Si hay una diferencia de existencias en el formulario, registrar el movimiento correspondiente
        if (stockDiff !== 0) {
            const type = stockDiff > 0 ? 'Entrada' : 'Salida';
            const absQty = Math.abs(stockDiff);
            const concept = 'Ajuste manual (Edición de producto)';

            db.prepare(`
                INSERT INTO inventory_movements (product_id, type, quantity, concept, created_at)
                VALUES (?, ?, ?, ?, ?)
            `).run(id, type, absQty, concept, now);

            db.prepare(`
                UPDATE inventory
                SET stock = stock + ?,
                    updated_at = ?
                WHERE id = ?
            `).run(stockDiff, now, id);
        }
    });

    transaction();
    return getProductById(id);
}

function deleteProduct(id) {
    const db = getDb();
    db.prepare('DELETE FROM inventory WHERE id = ?').run(id);
    return true;
}

function adjustStock(id, quantity, type, concept) {
    const db = getDb();
    const now = dayjs().toISOString();

    const product = getProductById(id);
    if (!product) {
        throw new Error('Producto no encontrado.');
    }

    const qty = Math.max(0.001, Number(quantity) || 0);
    if (qty <= 0) {
        throw new Error('La cantidad a ajustar debe ser mayor a cero.');
    }

    if (!['Entrada', 'Salida'].includes(type)) {
        throw new Error('Tipo de movimiento inválido (debe ser Entrada o Salida).');
    }

    // Si es salida, verificar que no quede negativo (opcional pero recomendado)
    if (type === 'Salida' && product.stock - qty < 0) {
        throw new Error(`Inventario insuficiente. Stock actual: ${product.stock}, solicitado: ${qty}`);
    }

    const adjustment = type === 'Entrada' ? qty : -qty;

    const transaction = db.transaction(() => {
        db.prepare(`
            INSERT INTO inventory_movements (product_id, type, quantity, concept, created_at)
            VALUES (?, ?, ?, ?, ?)
        `).run(id, type, qty, String(concept || 'Ajuste manual').trim(), now);

        db.prepare(`
            UPDATE inventory
            SET stock = stock + ?,
                updated_at = ?
            WHERE id = ?
        `).run(adjustment, now, id);
    });

    transaction();
    return getProductById(id);
}

function getProductMovements(productId) {
    const db = getDb();
    return db.prepare(`
        SELECT *
        FROM inventory_movements
        WHERE product_id = ?
        ORDER BY datetime(created_at) DESC, id DESC
    `).all(productId);
}

module.exports = {
    listProducts,
    getProductById,
    getProductByCode,
    createProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    getProductMovements
};
