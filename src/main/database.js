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
    setSetting.run('default_warranty_days', '30');
    setSetting.run('default_warranty_terms', 'La garantía cubre únicamente el trabajo realizado y/o la refacción instalada, siempre que el equipo no presente golpes, humedad, manipulación externa, software modificado o daños ajenos a la reparación realizada.');
    setSetting.run('public_url', 'reparacell://garantia/');
    setSetting.run('evidence_session_minutes', '30');
    setSetting.run('evidence_upload_max_mb', '10');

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

    ensureColumn('evidence_photos', 'session_id', 'INTEGER');
    ensureColumn('evidence_photos', 'photo_type', 'TEXT');
    ensureColumn('evidence_photos', 'mime_type', 'TEXT');
    ensureColumn('evidence_photos', 'size_bytes', 'INTEGER');
    ensureColumn('evidence_photos', 'width', 'INTEGER');
    ensureColumn('evidence_photos', 'height', 'INTEGER');
    ensureColumn('orders', 'warranty_activated_at', 'TEXT');
    ensureColumn('orders', 'warranty_needs_update', 'INTEGER NOT NULL DEFAULT 0');
    ensureColumn('orders', 'archived_at', 'TEXT');
    ensureColumn('orders', 'trashed_at', 'TEXT');
    ensureColumn('orders', 'trash_until', 'TEXT');

    db.exec(`CREATE INDEX IF NOT EXISTS idx_evidence_sessions_order_active ON evidence_sessions(order_id, is_active)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_evidence_sessions_token_hash ON evidence_sessions(token_hash)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_evidence_photos_order_session ON evidence_photos(order_id, session_id)`);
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

module.exports = {
    initDatabase,
    getDb
};
