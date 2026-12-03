const crypto = require('crypto');
const { getDb } = require('./database');

// Memory cache to avoid DB hits on high frequency calls
const sessionCache = new Map();
const EXTENSION_THRESHOLD_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const DEFAULT_LIFETIME_DAYS = 30;
const LAST_ACTIVE_THROTTLE_MS = 5 * 60 * 1000; // Update DB at most once every 5 minutes

function generateToken() {
    return crypto.randomBytes(32).toString('hex');
}

/**
 * Creates and persists a new web session in SQLite and memory cache.
 */
function createSession(username, userAgent = '', daysValid = DEFAULT_LIFETIME_DAYS) {
    const db = getDb();
    const token = generateToken();
    const now = new Date();
    const createdAt = now.toISOString();
    const expiresAt = new Date(now.getTime() + daysValid * 24 * 60 * 60 * 1000).toISOString();
    const lastActiveAt = createdAt;

    const session = {
        token,
        username: String(username || 'admin'),
        created_at: createdAt,
        expires_at: expiresAt,
        last_active_at: lastActiveAt,
        user_agent: String(userAgent || '').slice(0, 500)
    };

    if (db) {
        const stmt = db.prepare(`
            INSERT INTO web_sessions (token, username, created_at, expires_at, last_active_at, user_agent)
            VALUES (?, ?, ?, ?, ?, ?)
        `);
        stmt.run(session.token, session.username, session.created_at, session.expires_at, session.last_active_at, session.user_agent);
    }

    sessionCache.set(token, { ...session, _cachedAt: Date.now() });
    return session;
}

/**
 * Validates an auth token against cache and SQLite.
 * Refreshes expiration if close to expiring (sliding window).
 * Returns session object if valid, null otherwise.
 */
function validateSession(token) {
    if (!token || typeof token !== 'string') return null;

    const trimmed = token.trim();
    if (!trimmed) return null;

    const now = Date.now();
    let session = sessionCache.get(trimmed);

    if (session) {
        const expiresTime = new Date(session.expires_at).getTime();
        if (expiresTime > now) {
            touchSessionIfNeeded(session, now);
            return session;
        } else {
            sessionCache.delete(trimmed);
            deleteSession(trimmed);
            return null;
        }
    }

    // Not in cache; query SQLite
    const db = getDb();
    if (!db) return null;

    try {
        const stmt = db.prepare(`
            SELECT token, username, created_at, expires_at, last_active_at, user_agent
            FROM web_sessions
            WHERE token = ? AND expires_at > datetime('now')
        `);
        const row = stmt.get(trimmed);
        if (!row) return null;

        session = { ...row, _cachedAt: now };
        sessionCache.set(trimmed, session);
        touchSessionIfNeeded(session, now);
        return session;
    } catch (err) {
        console.error('Error validating session from database:', err);
        return null;
    }
}

/**
 * Updates last_active_at and extends expires_at if approaching expiration.
 */
function touchSessionIfNeeded(session, now) {
    const db = getDb();
    if (!db || !session) return;

    let shouldUpdateDb = false;
    const expiresTime = new Date(session.expires_at).getTime();
    const lastActiveTime = new Date(session.last_active_at).getTime();

    // 1. Sliding expiration: if less than 7 days remain, extend by 30 days
    if (expiresTime - now < EXTENSION_THRESHOLD_MS) {
        session.expires_at = new Date(now + DEFAULT_LIFETIME_DAYS * 24 * 60 * 60 * 1000).toISOString();
        shouldUpdateDb = true;
    }

    // 2. Throttle last_active_at update in DB to once every 5 minutes
    if (now - lastActiveTime > LAST_ACTIVE_THROTTLE_MS) {
        session.last_active_at = new Date(now).toISOString();
        shouldUpdateDb = true;
    }

    if (shouldUpdateDb) {
        try {
            db.prepare(`
                UPDATE web_sessions
                SET expires_at = ?, last_active_at = ?
                WHERE token = ?
            `).run(session.expires_at, session.last_active_at, session.token);
            session._cachedAt = now;
        } catch (err) {
            console.error('Error updating session timestamps:', err);
        }
    }
}

/**
 * Removes a session from SQLite and cache (logout).
 */
function deleteSession(token) {
    if (!token) return;
    const trimmed = token.trim();
    sessionCache.delete(trimmed);

    const db = getDb();
    if (!db) return;

    try {
        db.prepare('DELETE FROM web_sessions WHERE token = ?').run(trimmed);
    } catch (err) {
        console.error('Error deleting session:', err);
    }
}

/**
 * Deletes all sessions for a specific username (e.g. after password change).
 */
function deleteAllSessionsForUser(username) {
    if (!username) return;
    for (const [token, sess] of sessionCache.entries()) {
        if (sess.username === username) {
            sessionCache.delete(token);
        }
    }

    const db = getDb();
    if (!db) return;

    try {
        db.prepare('DELETE FROM web_sessions WHERE username = ?').run(username);
    } catch (err) {
        console.error('Error deleting user sessions:', err);
    }
}

/**
 * Cleans up expired sessions from SQLite.
 */
function cleanExpiredSessions() {
    const now = Date.now();
    for (const [token, sess] of sessionCache.entries()) {
        if (new Date(sess.expires_at).getTime() <= now) {
            sessionCache.delete(token);
        }
    }

    const db = getDb();
    if (!db) return 0;

    try {
        const info = db.prepare("DELETE FROM web_sessions WHERE expires_at <= datetime('now')").run();
        return info.changes;
    } catch (err) {
        console.error('Error cleaning expired sessions:', err);
        return 0;
    }
}

module.exports = {
    createSession,
    validateSession,
    deleteSession,
    deleteAllSessionsForUser,
    cleanExpiredSessions
};
