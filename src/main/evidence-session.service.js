const crypto = require('crypto');
const dayjs = require('dayjs');
const { getDb } = require('./database');

function sha256(value) {
    return crypto.createHash('sha256').update(String(value || '')).digest('hex');
}

function getEvidenceSessionMinutes() {
    const db = getDb();
    const row = db.prepare("SELECT value FROM settings WHERE key = 'evidence_session_minutes'").get();
    const minutes = parseInt(row?.value, 10);
    return Number.isFinite(minutes) && minutes > 0 ? minutes : 30;
}

function getNowIso() {
    return dayjs().toISOString();
}

function getSessionState(session) {
    if (!session) return 'cerrada';
    if (!Number(session.is_active)) return 'cerrada';
    if (dayjs().isAfter(dayjs(session.expires_at))) return 'vencida';
    return 'activa';
}

function hydrateSession(session) {
    if (!session) return null;

    return {
        id: session.id,
        order_id: session.order_id,
        expires_at: session.expires_at,
        is_active: Number(session.is_active) === 1,
        created_at: session.created_at,
        closed_at: session.closed_at || null,
        status: getSessionState(session)
    };
}

function getLatestSessionForOrder(orderId) {
    const db = getDb();
    const session = db.prepare(`
        SELECT *
        FROM evidence_sessions
        WHERE order_id = ?
        ORDER BY datetime(created_at) DESC, id DESC
        LIMIT 1
    `).get(orderId);

    return hydrateSession(session);
}

function getActiveSessionForOrder(orderId) {
    const db = getDb();
    const session = db.prepare(`
        SELECT *
        FROM evidence_sessions
        WHERE order_id = ? AND is_active = 1
        ORDER BY datetime(created_at) DESC, id DESC
        LIMIT 1
    `).get(orderId);

    if (!session) return null;
    if (dayjs().isAfter(dayjs(session.expires_at))) {
        markSessionClosed(session.id, session.order_id);
        return hydrateSession({ ...session, is_active: 0, closed_at: getNowIso() });
    }

    return hydrateSession(session);
}

function getSessionByToken(orderId, token) {
    const db = getDb();
    const tokenHash = sha256(token);
    const session = db.prepare(`
        SELECT *
        FROM evidence_sessions
        WHERE order_id = ? AND token_hash = ?
        ORDER BY id DESC
        LIMIT 1
    `).get(orderId, tokenHash);

    return session ? hydrateSession(session) : null;
}

function markSessionClosed(sessionId, orderId) {
    const db = getDb();
    const now = getNowIso();
    db.prepare(`
        UPDATE evidence_sessions
        SET is_active = 0, closed_at = ?
        WHERE id = ? AND order_id = ?
    `).run(now, sessionId, orderId);
}

function closeActiveSessionsForOrder(orderId) {
    const db = getDb();
    const now = getNowIso();
    db.prepare(`
        UPDATE evidence_sessions
        SET is_active = 0, closed_at = ?
        WHERE order_id = ? AND is_active = 1
    `).run(now, orderId);
}

function createSession(orderId) {
    const db = getDb();
    const now = getNowIso();
    const expiresAt = dayjs().add(getEvidenceSessionMinutes(), 'minute').toISOString();
    const token = crypto.randomBytes(24).toString('hex');
    const tokenHash = sha256(token);

    closeActiveSessionsForOrder(orderId);

    const insert = db.prepare(`
        INSERT INTO evidence_sessions (
            order_id, token_hash, expires_at, is_active, created_at, closed_at
        ) VALUES (
            @order_id, @token_hash, @expires_at, 1, @created_at, NULL
        )
    `);

    const info = insert.run({
        order_id: orderId,
        token_hash: tokenHash,
        expires_at: expiresAt,
        created_at: now
    });

    return {
        token,
        session: hydrateSession(db.prepare('SELECT * FROM evidence_sessions WHERE id = ?').get(info.lastInsertRowid))
    };
}

function ensureFreshSession(orderId) {
    const current = getActiveSessionForOrder(orderId);
    if (current && current.status === 'activa') {
        return current;
    }
    return createSession(orderId).session;
}

function validateSessionToken(orderId, token) {
    if (!token) return { valid: false, reason: 'Token faltante.' };

    const session = getSessionByToken(orderId, token);
    if (!session) {
        return { valid: false, reason: 'Token inválido.' };
    }

    if (!session.is_active) {
        return { valid: false, reason: 'La sesión está cerrada.' };
    }

    if (dayjs().isAfter(dayjs(session.expires_at))) {
        markSessionClosed(session.id, session.order_id);
        return { valid: false, reason: 'La sesión expiró.' };
    }

    return { valid: true, session };
}

function closeSession(sessionId, orderId) {
    markSessionClosed(sessionId, orderId);
    return getLatestSessionForOrder(orderId);
}

function closeLatestSession(orderId) {
    const session = getActiveSessionForOrder(orderId) || getLatestSessionForOrder(orderId);
    if (!session) return null;
    return closeSession(session.id, orderId);
}

module.exports = {
    createSession,
    ensureFreshSession,
    getActiveSessionForOrder,
    getLatestSessionForOrder,
    getSessionByToken,
    validateSessionToken,
    closeSession,
    closeLatestSession,
    getSessionState,
    getEvidenceSessionMinutes,
    sha256
};
