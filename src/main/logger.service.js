const util = require('util');

const MAX_LOG_HISTORY = 100;
const logHistory = [];
let broadcastCallback = null;
let isIntercepting = false;

const originalConsole = {
    log: console.log,
    info: console.info,
    warn: console.warn,
    error: console.error,
    debug: console.debug
};

function formatMessage(args) {
    return util.format(...args);
}

function processLog(level, args) {
    const message = formatMessage(args);
    const timestamp = new Date().toISOString();
    
    const logEntry = {
        level,
        message,
        timestamp
    };

    logHistory.push(logEntry);
    if (logHistory.length > MAX_LOG_HISTORY) {
        logHistory.shift(); // Keep only the latest MAX_LOG_HISTORY items
    }

    if (broadcastCallback) {
        broadcastCallback('console:log', logEntry);
    }
}

function initLogger() {
    if (isIntercepting) return;
    isIntercepting = true;

    console.log = (...args) => {
        processLog('INFO', args);
        originalConsole.log(...args);
    };

    console.info = (...args) => {
        processLog('INFO', args);
        originalConsole.info(...args);
    };

    console.warn = (...args) => {
        processLog('WARN', args);
        originalConsole.warn(...args);
    };

    console.error = (...args) => {
        processLog('ERROR', args);
        originalConsole.error(...args);
    };

    console.debug = (...args) => {
        processLog('DEBUG', args);
        originalConsole.debug(...args);
    };
    
    originalConsole.log('[Logger] Consola interceptada para Web Dashboard.');
}

function setBroadcastCallback(cb) {
    broadcastCallback = cb;
}

function getLogHistory() {
    return logHistory;
}

module.exports = {
    initLogger,
    setBroadcastCallback,
    getLogHistory
};
