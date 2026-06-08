const { getDb } = require('./database');

const DEFAULT_BUSINESS_NAME = 'ReparaCell Cabada';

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
        business_name: getSettingValue('business_name', DEFAULT_BUSINESS_NAME) || DEFAULT_BUSINESS_NAME
    };
}

function updateAppSettings(updates = {}) {
    if (Object.prototype.hasOwnProperty.call(updates, 'business_name')) {
        const nextBusinessName = String(updates.business_name ?? '').trim() || DEFAULT_BUSINESS_NAME;
        setSettingValue('business_name', nextBusinessName);
    }

    return getAppSettings();
}

module.exports = {
    DEFAULT_BUSINESS_NAME,
    getSettingValue,
    setSettingValue,
    getAppSettings,
    updateAppSettings
};
