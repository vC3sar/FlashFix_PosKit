const { getDb } = require('./database');

const DEFAULT_BUSINESS_NAME = 'ReparaCell Cabada';
const DEFAULT_THEME_MODE = 'system';
const DEFAULT_TICKET_FORMAT = 'a4';
const DEFAULT_POS_LOCK_PIN = '1234';
const DEFAULT_BACKUP_MAX = 10;
const DEFAULT_BACKUP_AUTO_ENABLED = true;
const DEFAULT_PDF_FOOTER_MSG = 'Presenta este documento para revisión o garantía.';
const DEFAULT_WARRANTY_TERMS = 'La garantía cubre únicamente el trabajo realizado y/o la refacción instalada por ReparaCell Cabada, siempre que la falla esté directamente relacionada con el servicio efectuado.\n\nNo cubre daños o fallas por golpes, caídas, presión, humedad, líquidos, sulfatación, sobrecalentamiento, uso de cargadores o accesorios genéricos/dañados, variaciones eléctricas, manipulación por terceros, apertura del equipo, reparaciones externas, software modificado, bloqueos de cuentas, virus, apps instaladas por el cliente, mal uso, desgaste, daños ocultos, fallas internas no detectables, fallas no reportadas o problemas ajenos a la reparación.\n\nEn equipos mojados, golpeados, previamente manipulados o reparados por terceros, no se garantiza el funcionamiento total, ya que pueden aparecer fallas posteriores aunque el servicio solicitado haya sido realizado correctamente.\n\nToda garantía queda sujeta a revisión técnica y se invalida si el equipo presenta señales de mal uso, daño físico, humedad, apertura, manipulación externa o alteraciones posteriores al servicio.';


function normalizeThemeMode(value) {
    const normalized = String(value ?? '').trim().toLowerCase();
    if (normalized === 'light' || normalized === 'dark' || normalized === 'system' || normalized === 'purple-lowspec') {
        return normalized;
    }
    return DEFAULT_THEME_MODE;
}

function normalizeBooleanSetting(value, fallback = DEFAULT_BACKUP_AUTO_ENABLED) {
    if (typeof value === 'boolean') {
        return value;
    }

    if (value === undefined || value === null || value === '') {
        return !!fallback;
    }

    const normalized = String(value).trim().toLowerCase();
    if (['1', 'true', 'yes', 'on', 'si', 'sí'].includes(normalized)) {
        return true;
    }

    if (['0', 'false', 'no', 'off'].includes(normalized)) {
        return false;
    }

    return !!fallback;
}

function normalizePositiveInteger(value, fallback = DEFAULT_BACKUP_MAX) {
    const parsed = Number.parseInt(String(value ?? '').trim(), 10);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        return fallback;
    }

    return parsed;
}

function getSettingValue(key, fallback = '') {
    const db = getDb();
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
    return row?.value ?? fallback;
}

function setSettingValue(key, value) {
    const db = getDb();
    const normalizedValue = String(value ?? '').trim();

    db.prepare(`
        INSERT INTO settings (key, value)
        VALUES (?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `).run(key, normalizedValue);

    return normalizedValue;
}

function getAppSettings() {
    return {
        business_name: getSettingValue('business_name', DEFAULT_BUSINESS_NAME) || DEFAULT_BUSINESS_NAME,
        business_logo: getSettingValue('business_logo', ''),
        technician_stamp: getSettingValue('technician_stamp', ''),
        business_address: getSettingValue('business_address', ''),
        business_phone: getSettingValue('business_phone', ''),
        business_whatsapp: getSettingValue('business_whatsapp', ''),
        business_email: getSettingValue('business_email', ''),
        business_social: getSettingValue('business_social', ''),
        pdf_footer_msg: getSettingValue('pdf_footer_msg', DEFAULT_PDF_FOOTER_MSG),
        default_warranty_terms: getSettingValue('default_warranty_terms', DEFAULT_WARRANTY_TERMS),
        theme_mode: normalizeThemeMode(getSettingValue('theme_mode', DEFAULT_THEME_MODE)),
        inventory_server_autostart: normalizeBooleanSetting(getSettingValue('inventory_server_autostart', '0'), false),
        app_server_autostart: normalizeBooleanSetting(getSettingValue('app_server_autostart', '0'), false),
        ticket_format: ['a4', 'thermal80', 'thermal58'].includes(getSettingValue('ticket_format', DEFAULT_TICKET_FORMAT))
            ? getSettingValue('ticket_format', DEFAULT_TICKET_FORMAT)
            : DEFAULT_TICKET_FORMAT,
        ticket_printer: getSettingValue('ticket_printer', ''),
        ticket_auto_print: normalizeBooleanSetting(getSettingValue('ticket_auto_print', '0'), false),
        ticket_silent_print: normalizeBooleanSetting(getSettingValue('ticket_silent_print', '0'), false),
        pos_lock_pin: getSettingValue('pos_lock_pin', DEFAULT_POS_LOCK_PIN) || DEFAULT_POS_LOCK_PIN
    };
}

function getBackupSettings() {
    const autoEnabled = normalizeBooleanSetting(getSettingValue('backup_auto_enabled', DEFAULT_BACKUP_AUTO_ENABLED ? '1' : '0'));
    return {
        destination: getSettingValue('backup_destination', ''),
        max_backups: normalizePositiveInteger(getSettingValue('backup_max_backups', String(DEFAULT_BACKUP_MAX)), DEFAULT_BACKUP_MAX),
        auto_enabled: autoEnabled,
        last_auto_backup_at: getSettingValue('backup_last_auto_backup_at', ''),
        default_max_backups: DEFAULT_BACKUP_MAX,
        default_auto_enabled: DEFAULT_BACKUP_AUTO_ENABLED
    };
}

function updateAppSettings(updates = {}) {
    if (Object.prototype.hasOwnProperty.call(updates, 'business_name')) {
        const nextBusinessName = String(updates.business_name ?? '').trim() || DEFAULT_BUSINESS_NAME;
        setSettingValue('business_name', nextBusinessName);
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'business_logo')) {
        const nextBusinessLogo = String(updates.business_logo ?? '').trim();
        setSettingValue('business_logo', nextBusinessLogo);
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'technician_stamp')) {
        const nextTechnicianStamp = String(updates.technician_stamp ?? '').trim();
        setSettingValue('technician_stamp', nextTechnicianStamp);
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'business_address')) {
        setSettingValue('business_address', String(updates.business_address ?? '').trim());
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'business_phone')) {
        setSettingValue('business_phone', String(updates.business_phone ?? '').trim());
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'business_whatsapp')) {
        setSettingValue('business_whatsapp', String(updates.business_whatsapp ?? '').trim());
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'business_email')) {
        setSettingValue('business_email', String(updates.business_email ?? '').trim());
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'business_social')) {
        setSettingValue('business_social', String(updates.business_social ?? '').trim());
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'pdf_footer_msg')) {
        setSettingValue('pdf_footer_msg', String(updates.pdf_footer_msg ?? '').trim());
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'default_warranty_terms')) {
        setSettingValue('default_warranty_terms', String(updates.default_warranty_terms ?? '').trim());
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'theme_mode')) {
        const nextThemeMode = normalizeThemeMode(updates.theme_mode);
        setSettingValue('theme_mode', nextThemeMode);
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'inventory_server_autostart')) {
        const nextAutostart = normalizeBooleanSetting(updates.inventory_server_autostart, false);
        setSettingValue('inventory_server_autostart', nextAutostart ? '1' : '0');
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'app_server_autostart')) {
        const nextAutostart = normalizeBooleanSetting(updates.app_server_autostart, false);
        setSettingValue('app_server_autostart', nextAutostart ? '1' : '0');
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'ticket_format')) {
        const fmt = String(updates.ticket_format ?? '').trim().toLowerCase();
        setSettingValue('ticket_format', ['a4', 'thermal80', 'thermal58'].includes(fmt) ? fmt : DEFAULT_TICKET_FORMAT);
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'ticket_printer')) {
        setSettingValue('ticket_printer', String(updates.ticket_printer ?? '').trim());
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'ticket_auto_print')) {
        const autoPrint = normalizeBooleanSetting(updates.ticket_auto_print, false);
        setSettingValue('ticket_auto_print', autoPrint ? '1' : '0');
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'ticket_silent_print')) {
        const silentPrint = normalizeBooleanSetting(updates.ticket_silent_print, false);
        setSettingValue('ticket_silent_print', silentPrint ? '1' : '0');
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'pos_lock_pin')) {
        const pin = String(updates.pos_lock_pin ?? '').replace(/\s+/g, '');
        if (pin) {
            setSettingValue('pos_lock_pin', pin);
        }
    }

    return getAppSettings();
}

function updateBackupSettings(updates = {}) {
    if (Object.prototype.hasOwnProperty.call(updates, 'destination')) {
        const nextDestination = String(updates.destination ?? '').trim();
        setSettingValue('backup_destination', nextDestination);
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'max_backups')) {
        const nextMaxBackups = normalizePositiveInteger(updates.max_backups, DEFAULT_BACKUP_MAX);
        setSettingValue('backup_max_backups', String(nextMaxBackups));
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'auto_enabled')) {
        const nextAutoEnabled = normalizeBooleanSetting(updates.auto_enabled, DEFAULT_BACKUP_AUTO_ENABLED);
        setSettingValue('backup_auto_enabled', nextAutoEnabled ? '1' : '0');
    }

    if (Object.prototype.hasOwnProperty.call(updates, 'last_auto_backup_at')) {
        const nextLastAutoBackupAt = String(updates.last_auto_backup_at ?? '').trim();
        setSettingValue('backup_last_auto_backup_at', nextLastAutoBackupAt);
    }

    return getBackupSettings();
}

module.exports = {
    DEFAULT_BUSINESS_NAME,
    DEFAULT_THEME_MODE,
    DEFAULT_BACKUP_MAX,
    DEFAULT_BACKUP_AUTO_ENABLED,
    DEFAULT_PDF_FOOTER_MSG,
    DEFAULT_WARRANTY_TERMS,
    normalizeThemeMode,
    getSettingValue,
    setSettingValue,
    getAppSettings,
    updateAppSettings,
    getBackupSettings,
    updateBackupSettings,
    normalizeBooleanSetting,
    normalizePositiveInteger
};
