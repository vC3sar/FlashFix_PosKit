const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

let db;

function initDatabase(userDataPath) {
    // Para esta MVP, usaremos una carpeta 'data' local en el ejecutable, o en userDataPath
    // Usaremos userDataPath como base para asegurar que funciona en producción
    const dataPath = path.join(userDataPath, 'data');
    const dbDir = path.join(dataPath, 'db');

    // Asegurar que los directorios existen
    if (!fs.existsSync(dataPath)) {
        fs.mkdirSync(dataPath, { recursive: true });
    }
    if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
    }

    const dbPath = path.join(dbDir, 'reparacell.db');
    if (db) {
        try {
            db.close();
        } catch (error) {
            // Ignore close errors while replacing the connection.
        }
    }
    db = new Database(dbPath, { verbose: null }); // poner console.log para debug si es necesario

    // Habilitar claves foráneas
    db.pragma('foreign_keys = ON');

    // Crear tablas
    createTables();

    return {
        db,
        dataPath
    };
}

function createTables() {
    const legacyDefaultWarrantyTerms = 'La garantía cubre únicamente el trabajo realizado y/o la refacción instalada, siempre que el equipo no presente golpes, humedad, manipulación externa, software modificado o daños ajenos a la reparación realizada.';
    const improvedDefaultWarrantyTerms = 'La garantía cubre únicamente el trabajo realizado y/o la refacción instalada por ReparaCell Cabada, siempre que la falla esté directamente relacionada con el servicio efectuado.\n\nNo cubre daños o fallas por golpes, caídas, presión, humedad, líquidos, sulfatación, sobrecalentamiento, uso de cargadores o accesorios genéricos/dañados, variaciones eléctricas, manipulación por terceros, apertura del equipo, reparaciones externas, software modificado, bloqueos de cuentas, virus, apps instaladas por el cliente, mal uso, desgaste, daños ocultos, fallas internas no detectables, fallas no reportadas o problemas ajenos a la reparación.\n\nEn equipos mojados, golpeados, previamente manipulados o reparados por terceros, no se garantiza el funcionamiento total, ya que pueden aparecer fallas posteriores aunque el servicio solicitado haya sido realizado correctamente.\n\nToda garantía queda sujeta a revisión técnica y se invalida si el equipo presenta señales de mal uso, daño físico, humedad, apertura, manipulación externa o alteraciones posteriores al servicio.';

    // Tabla settings
    db.exec(`
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT
        )
    `);

    // Configuraciones por defecto
    const getSetting = db.prepare('SELECT value FROM settings WHERE key = ?');
    const setSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
    
    setSetting.run('business_name', 'ReparaCell Cabada');
    setSetting.run('business_phone', '');
    setSetting.run('theme_mode', 'system');
    setSetting.run('default_warranty_days', '30');
    setSetting.run('default_warranty_terms', improvedDefaultWarrantyTerms);
    setSetting.run('public_url', 'reparacell://garantia/');
    setSetting.run('evidence_session_minutes', '30');
    setSetting.run('evidence_upload_max_mb', '10');

    const warrantySetting = getSetting.get('default_warranty_terms');
    if (!warrantySetting?.value || warrantySetting.value === legacyDefaultWarrantyTerms) {
        db.prepare('UPDATE settings SET value = ? WHERE key = ?').run(improvedDefaultWarrantyTerms, 'default_warranty_terms');
    }

    // Tabla orders
    db.exec(`
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            folio TEXT UNIQUE NOT NULL,
            customer_name TEXT,
            customer_phone TEXT,
            device_brand TEXT,
            device_model TEXT,
            device_type TEXT,
            imei_serial TEXT,
            reported_issue TEXT,
            diagnosis TEXT,
            work_done TEXT,
            parts_used TEXT,
            total_cost REAL,
            advance_payment REAL,
            remaining_balance REAL,
            status TEXT,
            received_at TEXT,
            delivered_at TEXT,
            warranty_days INTEGER,
            warranty_until TEXT,
            warranty_terms TEXT,
            internal_notes TEXT,
            created_at TEXT,
            updated_at TEXT
        )
    `);

    // Tabla evidence_photos
    db.exec(`
        CREATE TABLE IF NOT EXISTS evidence_photos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER,
            type TEXT,
            session_id INTEGER,
            photo_type TEXT,
            file_path TEXT,
            original_name TEXT,
            mime_type TEXT,
            size_bytes INTEGER,
            width INTEGER,
            height INTEGER,
            created_at TEXT,
            FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
        )
    `);

    db.exec(`
        CREATE TABLE IF NOT EXISTS evidence_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            token_hash TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL,
            closed_at TEXT,
            FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
        )
    `);

    db.exec(`
        CREATE TABLE IF NOT EXISTS order_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            amount REAL NOT NULL,
            note TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
        )
    `);

    db.exec(`
        CREATE TABLE IF NOT EXISTS sales (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            folio TEXT UNIQUE NOT NULL,
            customer_name TEXT,
            customer_phone TEXT,
            note TEXT,
            subtotal REAL NOT NULL DEFAULT 0,
            discount REAL NOT NULL DEFAULT 0,
            total REAL NOT NULL DEFAULT 0,
            payment_method TEXT NOT NULL,
            cash_received REAL,
            change_amount REAL,
            status TEXT NOT NULL DEFAULT 'Completada',
            cancellation_reason TEXT,
            cancelled_at TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    `);

    db.exec(`
        CREATE TABLE IF NOT EXISTS sale_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sale_id INTEGER NOT NULL,
            description TEXT NOT NULL,
            quantity REAL NOT NULL,
            unit_price REAL NOT NULL,
            line_total REAL NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE
        )
    `);

    // Tabla inventory
    db.exec(`
        CREATE TABLE IF NOT EXISTS inventory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT UNIQUE,
            name TEXT NOT NULL,
            description TEXT,
            category TEXT,
            stock REAL NOT NULL DEFAULT 0,
            min_stock REAL NOT NULL DEFAULT 0,
            cost_price REAL NOT NULL DEFAULT 0,
            sale_price REAL NOT NULL DEFAULT 0,
            location TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    `);

    // Tabla inventory_movements
    db.exec(`
        CREATE TABLE IF NOT EXISTS inventory_movements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id INTEGER NOT NULL,
            type TEXT NOT NULL,
            quantity REAL NOT NULL,
            concept TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY (product_id) REFERENCES inventory(id) ON DELETE CASCADE
        )
    `);

    // Tabla quotations
    db.exec(`
        CREATE TABLE IF NOT EXISTS quotations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            folio TEXT UNIQUE NOT NULL,
            customer_name TEXT,
            customer_phone TEXT,
            device_brand TEXT,
            device_model TEXT,
            device_type TEXT,
            reported_issue TEXT,
            diagnosis TEXT,
            parts_cost REAL DEFAULT 0,
            labor_cost REAL DEFAULT 0,
            total_cost REAL NOT NULL DEFAULT 0,
            estimated_time TEXT,
            warranty_days INTEGER DEFAULT 30,
            validity_days INTEGER DEFAULT 15,
            internal_notes TEXT,
            status TEXT NOT NULL DEFAULT 'Pendiente',
            converted_order_id INTEGER,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (converted_order_id) REFERENCES orders(id) ON DELETE SET NULL
        )
    `);

    // Tabla web_sessions para persistencia de autenticación web/API
    db.exec(`
        CREATE TABLE IF NOT EXISTS web_sessions (
            token TEXT PRIMARY KEY,
            username TEXT NOT NULL,
            created_at TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            last_active_at TEXT NOT NULL,
            user_agent TEXT
        )
    `);

    ensureColumn('evidence_photos', 'session_id', 'INTEGER');
    ensureColumn('evidence_photos', 'photo_type', 'TEXT');
    ensureColumn('evidence_photos', 'mime_type', 'TEXT');
    ensureColumn('evidence_photos', 'size_bytes', 'INTEGER');
    ensureColumn('evidence_photos', 'width', 'INTEGER');
    ensureColumn('evidence_photos', 'height', 'INTEGER');
    ensureColumn('orders', 'internal_notes', 'TEXT');
    ensureColumn('orders', 'device_password', 'TEXT');
    ensureColumn('orders', 'unlock_pattern', 'TEXT');
    ensureColumn('orders', 'warranty_activated_at', 'TEXT');
    ensureColumn('orders', 'warranty_needs_update', 'INTEGER NOT NULL DEFAULT 0');
    ensureColumn('orders', 'archived_at', 'TEXT');
    ensureColumn('orders', 'trashed_at', 'TEXT');
    ensureColumn('orders', 'trash_until', 'TEXT');
    ensureColumn('sale_items', 'product_id', 'INTEGER REFERENCES inventory(id) ON DELETE SET NULL');
    ensureColumn('sale_items', 'discount', 'REAL NOT NULL DEFAULT 0');
    ensureColumn('sale_items', 'order_id', 'INTEGER');
    ensureColumn('inventory', 'wholesale_price', 'REAL NOT NULL DEFAULT 0');
    ensureColumn('inventory', 'wholesale_min_qty', 'REAL NOT NULL DEFAULT 0');
    ensureColumn('sales', 'customer_id', 'INTEGER');
    ensureColumn('sales', 'credit_balance', 'REAL NOT NULL DEFAULT 0');
    ensureColumn('sales', 'shift_id', 'INTEGER');

    // Tabla cash_shifts (Turnos y Cortes de Caja)
    db.exec(`
        CREATE TABLE IF NOT EXISTS cash_shifts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            opened_by TEXT,
            opening_cash REAL NOT NULL DEFAULT 0,
            expected_cash REAL,
            counted_cash REAL,
            difference REAL,
            status TEXT NOT NULL DEFAULT 'Abierto',
            notes TEXT,
            opened_at TEXT NOT NULL,
            closed_at TEXT
        )
    `);

    // Tabla cash_movements (Entradas y Salidas de Efectivo)
    db.exec(`
        CREATE TABLE IF NOT EXISTS cash_movements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            shift_id INTEGER NOT NULL,
            type TEXT NOT NULL,
            amount REAL NOT NULL,
            reason TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (shift_id) REFERENCES cash_shifts(id) ON DELETE CASCADE
        )
    `);

    // Tabla sale_payments (Desglose de Pago Mixto)
    db.exec(`
        CREATE TABLE IF NOT EXISTS sale_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sale_id INTEGER NOT NULL,
            method TEXT NOT NULL,
            amount REAL NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE
        )
    `);

    // Tablas sale_returns y sale_return_items (Devoluciones Parciales)
    db.exec(`
        CREATE TABLE IF NOT EXISTS sale_returns (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sale_id INTEGER NOT NULL,
            folio TEXT,
            total_refund REAL NOT NULL DEFAULT 0,
            reason TEXT,
            restock INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL,
            FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE
        )
    `);

    db.exec(`
        CREATE TABLE IF NOT EXISTS sale_return_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            return_id INTEGER NOT NULL,
            sale_item_id INTEGER,
            product_id INTEGER,
            description TEXT NOT NULL,
            quantity REAL NOT NULL,
            unit_price REAL NOT NULL,
            line_total REAL NOT NULL,
            FOREIGN KEY (return_id) REFERENCES sale_returns(id) ON DELETE CASCADE
        )
    `);

    // Tablas customers y customer_payments (Clientes Frecuentes y Fiado/Crédito)
    db.exec(`
        CREATE TABLE IF NOT EXISTS customers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT,
            credit_limit REAL NOT NULL DEFAULT 0,
            balance REAL NOT NULL DEFAULT 0,
            notes TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    `);

    db.exec(`
        CREATE TABLE IF NOT EXISTS customer_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER NOT NULL,
            sale_id INTEGER,
            amount REAL NOT NULL,
            method TEXT NOT NULL DEFAULT 'Efectivo',
            note TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
        )
    `);

    db.exec(`CREATE INDEX IF NOT EXISTS idx_evidence_sessions_order_active ON evidence_sessions(order_id, is_active)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_evidence_sessions_token_hash ON evidence_sessions(token_hash)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_evidence_photos_order_session ON evidence_photos(order_id, session_id)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_order_payments_order_created ON order_payments(order_id, created_at)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_sales_folio ON sales(folio)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales(created_at)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_sale_items_sale ON sale_items(sale_id)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_inventory_code ON inventory(code)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_inventory_name ON inventory(name)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_inventory_movements_product ON inventory_movements(product_id)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_quotations_folio ON quotations(folio)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_quotations_created_at ON quotations(created_at)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_quotations_status ON quotations(status)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_web_sessions_expires_at ON web_sessions(expires_at)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_cash_shifts_status ON cash_shifts(status)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_cash_movements_shift ON cash_movements(shift_id)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_sale_payments_sale ON sale_payments(sale_id)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_sale_returns_sale ON sale_returns(sale_id)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_customer_payments_customer ON customer_payments(customer_id)`);

    db.exec(`
        INSERT INTO order_payments (order_id, amount, note, created_at)
        SELECT id, advance_payment, 'Anticipo inicial', COALESCE(created_at, datetime('now'))
        FROM orders
        WHERE advance_payment > 0
          AND NOT EXISTS (
              SELECT 1
              FROM order_payments
              WHERE order_payments.order_id = orders.id
          )
    `);
}

function ensureColumn(tableName, columnName, columnDefinition) {
    const columns = db.prepare(`PRAGMA table_info(${tableName})`).all();
    const exists = columns.some(column => column.name === columnName);

    if (!exists) {
        db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDefinition}`);
    }
}

function getDb() {
    return db;
}

function closeDatabase() {
    if (!db) {
        return;
    }

    try {
        db.close();
    } finally {
        db = undefined;
    }
}

module.exports = {
    initDatabase,
    getDb,
    closeDatabase
};
