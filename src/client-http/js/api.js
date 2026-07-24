/**
 * api.js — HTTP + WebSocket adapter for the FlashFix web client.
 *
 * This module creates `window.api` with the same interface as the Electron
 * preload.js so that all renderer JS files work without modification.
 *
 * All calls go to the Express REST API exposed by app-server.service.js.
 * Real-time updates are delivered via WebSocket.
 */

const BASE = '';  // same origin

// ─── WebSocket ──────────────────────────────────────────────────────────────
let ws = null;
const wsListeners = {};

function connectWs() {
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${location.host}`;

    ws = new WebSocket(wsUrl);

    ws.addEventListener('open', () => {
        updateWsStatusBar('connected');
        scheduleReconnect.cancel();
    });

    ws.addEventListener('message', (event) => {
        try {
            const { event: evtName, data } = JSON.parse(event.data);
            if (wsListeners[evtName]) {
                wsListeners[evtName].forEach(cb => cb(data));
            }
        } catch (_) {}
    });

    ws.addEventListener('close', () => {
        updateWsStatusBar('reconnecting');
        scheduleReconnect();
    });

    ws.addEventListener('error', () => {
        updateWsStatusBar('disconnected');
    });
}

const scheduleReconnect = (() => {
    let timer = null;
    const fn = () => {
        timer = setTimeout(() => {
            connectWs();
        }, 3000);
    };
    fn.cancel = () => { if (timer) clearTimeout(timer); };
    return fn;
})();

export function onWsEvent(event, callback) {
    if (!wsListeners[event]) wsListeners[event] = [];
    wsListeners[event].push(callback);
}

function updateWsStatusBar(state) {
    const bar = document.getElementById('ws-status-bar');
    const text = document.getElementById('ws-status-text');
    if (!bar || !text) return;

    bar.className = `ws-status-bar ws-${state}`;
    if (state === 'connected') {
        text.textContent = '✓ Conectado al servidor';
        setTimeout(() => {
            if (bar.classList.contains('ws-connected')) {
                bar.className = 'ws-status-bar';
            }
        }, 2000);
    } else if (state === 'reconnecting') {
        text.textContent = 'Reconectando con el servidor...';
    } else {
        text.textContent = 'Sin conexión con el servidor';
    }
}

// ─── HTTP helper ─────────────────────────────────────────────────────────────
async function req(method, path, body) {
    const opts = {
        method,
        headers: { 'Content-Type': 'application/json' }
    };
    if (body !== undefined) opts.body = JSON.stringify(body);

    // Inject session token if present
    const token = localStorage.getItem('flashfix.authToken');
    if (token) {
        opts.headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(BASE + path, opts);
    const json = await res.json().catch(() => ({ ok: false, message: 'Error en la respuesta del servidor.' }));

    if (!json.ok) throw new Error(json.message || 'Error desconocido del servidor.');
    return json.data;
}

const get  = (path) => req('GET', path);
const post = (path, body) => req('POST', path, body);
const put  = (path, body) => req('PUT', path, body);
const del  = (path) => req('DELETE', path);

// ─── Download helper (for PDFs) ───────────────────────────────────────────
function downloadBlob(path, filename) {
    const token = localStorage.getItem('flashfix.authToken');
    const headers = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    return fetch(BASE + path, { headers })
        .then(res => {
            if (!res.ok) throw new Error('Error descargando archivo');
            return res.blob();
        })
        .then(blob => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename || 'archivo.pdf';
            document.body.appendChild(a);
            a.click();
            URL.revokeObjectURL(url);
            setTimeout(() => a.remove(), 1000);
            return path;
        });
}

// ─── Toast Notifications ─────────────────────────────────────────────────
export function showToast(message, type = 'info', duration = 4000) {
    const existing = document.querySelectorAll('.toast-notification');
    existing.forEach(t => t.remove());

    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    const icons = { success: 'fa-check-circle', error: 'fa-circle-exclamation', warning: 'fa-triangle-exclamation', info: 'fa-circle-info' };
    const colors = { success: 'var(--success)', error: 'var(--danger)', warning: 'var(--warning)', info: 'var(--info)' };
    toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}" style="color: ${colors[type] || colors.info};"></i> <span>${message}</span>`;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ─── Build window.api ─────────────────────────────────────────────────────
const api = {

    // Runtime info (web has no isDev from electron)
    runtime: { isDev: false },

    // Settings
    settings: {
        getAppSettings: () => get('/api/settings'),
        getPublicAppSettings: () => get('/api/settings/public'),
        update: (updates) => put('/api/settings', updates)
    },

    // Orders
    orders: {
        list:           (filters) => get(`/api/orders?${new URLSearchParams(filters || {})}`),
        get:            (id) => get(`/api/orders/${id}`),
        create:         (data) => post('/api/orders', data),
        update:         (id, data) => put(`/api/orders/${id}`, data),
        listPayments:   (id) => get(`/api/orders/${id}/payments`),
        addPayment:     (id, data) => post(`/api/orders/${id}/payments`, data),
        updatePayment:  (id, paymentId, data) => put(`/api/orders/${id}/payments/${paymentId}`, data),
        payOff:         (id) => post(`/api/orders/${id}/payoff`),
        deliver:        (id) => post(`/api/orders/${id}/deliver`),
        refreshWarranty:(id) => post(`/api/orders/${id}/refresh-warranty`),
        archive:        (id) => post(`/api/orders/${id}/archive`),
        trash:          (id) => post(`/api/orders/${id}/trash`),
        restore:        (id) => post(`/api/orders/${id}/restore`)
    },

    // Sales
    sales: {
        list:           (filters) => get(`/api/sales?${new URLSearchParams(filters || {})}`),
        get:            (id) => get(`/api/sales/${id}`),
        create:         (data) => post('/api/sales', data),
        cancel:         (id, reason) => post(`/api/sales/${id}/cancel`, { reason }),
        generateTicket: (sale) => downloadBlob(`/api/sales/${sale.id}/ticket-pdf`, `Ticket_${sale.folio}.pdf`),
        openWhatsApp:   () => { showToast('WhatsApp no disponible en el cliente web.', 'warning'); return Promise.reject(new Error('Not available')); },
        updateNote:     (id, note) => put(`/api/sales/${id}/note`, { note })
    },

    // Inventory
    inventory: {
        list:           (filters) => get(`/api/inventory?${new URLSearchParams(filters || {})}`),
        get:            (id) => get(`/api/inventory/${id}`),
        getByCode:      (code) => get(`/api/inventory/code/${encodeURIComponent(code)}`),
        create:         (data) => post('/api/inventory', data),
        update:         (id, data) => put(`/api/inventory/${id}`, data),
        delete:         (id) => del(`/api/inventory/${id}`),
        getMovements:   (id) => get(`/api/inventory/${id}/movements`),
        adjustStock:    (id, qty, type, concept) => post(`/api/inventory/${id}/adjust-stock`, { quantity: qty, type, concept })
    },

    // Inventory Mobile Server (warehouse)
    inventoryServer: {
        start:     () => post('/api/inventory-server/start'),
        stop:      () => post('/api/inventory-server/stop'),
        getStatus: () => get('/api/inventory-server/status')
    },

    // App Server (read-only from web — just shows status)
    appServer: {
        start:     () => showToast('El App HTTP Server debe iniciarse desde la app Electron.', 'warning'),
        stop:      () => showToast('El App HTTP Server debe detenerse desde la app Electron.', 'warning'),
        getStatus: () => Promise.resolve({ active: true, baseUrl: location.origin, localIp: location.hostname })
    },

    // Stats
    stats: {
        getDashboardStats: () => get('/api/stats/dashboard')
    },

    // Reports
    reports: {
        generate:   (params) => get(`/api/reports?${new URLSearchParams(params || {})}`),
        exportPdf:  (reportData) => post('/api/reports/pdf', reportData).catch(() => {
            // fallback: trigger download
            showToast('Generando PDF...', 'info');
            const token = localStorage.getItem('flashfix.authToken');
            const headers = { 'Content-Type': 'application/json' };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            return fetch('/api/reports/pdf', {
                method: 'POST',
                headers,
                body: JSON.stringify(reportData)
            }).then(res => {
                if (!res.ok) throw new Error('Error generando PDF');
                return res.blob();
            }).then(blob => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Reporte_${reportData.type || 'consolidado'}.pdf`;
                a.click();
                URL.revokeObjectURL(url);
            });
        })
    },

    // QR
    qr: {
        generate:        (folio) => get(`/api/orders/${folio}/qr`),
        generateGeneric: (text) => get(`/api/qr/generic?text=${encodeURIComponent(text)}`)
    },

    // WhatsApp (not available in web)
    whatsapp: {
        open: () => { showToast('WhatsApp no disponible en el cliente web.', 'warning'); }
    },

    // PDF (not available as native open in web — downloads instead)
    pdf: {
        generate: (order) => {
            showToast('PDFs se generan desde la app Electron.', 'warning');
            return Promise.resolve(null);
        }
    },

    // Backups (read-only from web)
    backup: {
        getSettings:    () => Promise.resolve({ auto_enabled: false, max_backups: 10, destination: '' }),
        updateSettings: () => { showToast('Configuración de backups disponible solo en la app Electron.', 'warning'); return Promise.resolve({}); },
        create:         () => { showToast('Los backups solo pueden crearse desde la app Electron.', 'warning'); return Promise.resolve({}); },
        list:           () => Promise.resolve([]),
        restore:        () => { showToast('La restauración solo está disponible en la app Electron.', 'warning'); return Promise.resolve({}); },
        delete:         () => { showToast('Eliminar backups solo está disponible en la app Electron.', 'warning'); return Promise.resolve({}); },
        prune:          () => Promise.resolve(0),
        chooseDestination: () => Promise.resolve(null),
        onStatus:       () => {}
    },

    // Maintenance
    maintenance: {
        getCounts:            () => get('/api/maintenance/counts').catch(() => ({ orders: 0, sales: 0 })),
        clearOrdersAndSales:  () => { showToast('Esta acción solo está disponible en la app Electron.', 'warning'); return Promise.resolve({ orders: 0, sales: 0 }); }
    },

    // Evidence (limited in web — no server-side camera)
    evidence: {
        startCapture:  () => { showToast('Captura de evidencia solo disponible en la app Electron.', 'warning'); return Promise.resolve(null); },
        getInfo:       () => Promise.resolve({ all_photos: [] }),
        closeCapture:  () => Promise.resolve(null),
        deletePhoto:   () => Promise.resolve(null),
        openFolder:    () => { showToast('Abrir carpeta solo disponible en la app Electron.', 'warning'); return Promise.resolve(null); }
    },

    // Files / Evidence photos (web upload via input)
    files: {
        uploadEvidence: () => { showToast('Sube fotos usando el botón de archivo en el formulario.', 'info'); return Promise.resolve(null); },
        getEvidence:    () => Promise.resolve([]),
        deleteEvidence: () => Promise.resolve(null)
    },

    // Data import/export (Electron only)
    data: {
        export: () => { showToast('La exportación de datos solo está disponible en la app Electron.', 'warning'); return Promise.resolve({ canceled: true }); },
        import: () => { showToast('La importación de datos solo está disponible en la app Electron.', 'warning'); return Promise.resolve({ canceled: true }); }
    },

    // Auth
    auth: {
        login: async (username, password) => {
            const opts = {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            };
            const res = await fetch(BASE + '/api/auth/login', opts);
            const json = await res.json().catch(() => ({ ok: false, message: 'Error de red.' }));
            return json;
        },
        checkSession: async () => {
            const token = localStorage.getItem('flashfix.authToken');
            if (!token) return { ok: true, data: { valid: false } };
            const opts = {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
            };
            const res = await fetch(BASE + '/api/auth/check-session', opts);
            const json = await res.json().catch(() => ({ ok: true, data: { valid: false } }));
            return json;
        },
        changeCredentials: (username, password) => post('/api/auth/change-credentials', { username, password }),
        getSuperadminUsername: () => get('/api/auth/username').then(d => d?.username || 'admin')
    }
};

// Expose as window.api (same as preload)
window.api = api;

// Connect WebSocket
connectWs();

// Listen for real-time updates and forward to app event system
['orders:created', 'orders:updated', 'sales:created', 'sales:updated',
 'inventory:created', 'inventory:updated', 'inventory:deleted',
 'settings:updated'].forEach(evt => {
    onWsEvent(evt, (data) => {
        if (window.app && typeof window.app.onServerUpdate === 'function') {
            window.app.onServerUpdate(evt, data);
        }
    });
});

export default api;
