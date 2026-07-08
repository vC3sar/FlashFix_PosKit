const QRCode = require('qrcode');
const { getDb } = require('./database');

async function generateOrderQR(folio) {
    const db = getDb();
    const getUrl = db.prepare("SELECT value FROM settings WHERE key = 'public_url'");
    let baseUrl = getUrl.get()?.value || 'reparacell://garantia/';
    
    if (!baseUrl.endsWith('/')) {
        baseUrl += '/';
    }

    const fullUrl = baseUrl + folio;

    try {
        // Return as Data URI (base64 string)
        const qrDataUrl = await QRCode.toDataURL(fullUrl, {
            errorCorrectionLevel: 'M',
            margin: 1,
            width: 150
        });
        return qrDataUrl;
    } catch (err) {
        console.error('Error generating QR', err);
        return null;
    }
}

async function generateGenericQR(text) {
    try {
        const qrDataUrl = await QRCode.toDataURL(text, {
            errorCorrectionLevel: 'M',
            margin: 2,
            width: 200
        });
        return qrDataUrl;
    } catch (err) {
        console.error('Error generating generic QR', err);
        return null;
    }
}

module.exports = {
    generateOrderQR,
    generateGenericQR
};
