const { getDb } = require('./database');

const DEFAULT_BUSINESS_NAME = 'ReparaCell Cabada';
const DEFAULT_THEME_MODE = 'system';
const DEFAULT_BACKUP_MAX = 10;
const DEFAULT_BACKUP_AUTO_ENABLED = true;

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
        theme_mode: normalizeThemeMode(getSettingValue('theme_mode', DEFAULT_THEME_MODE)),
        inventory_server_autostart: normalizeBooleanSetting(getSettingValue('inventory_server_autostart', '0'), false),
        app_server_autostart: normalizeBooleanSetting(getSettingValue('app_server_autostart', '0'), false)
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
