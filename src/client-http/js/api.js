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

// ─── Token & Cookie helpers (Soporte Dual: LocalStorage + Cookies) ───────────
export function getCookie(name) {
    const match = document.cookie.match(new RegExp('(?:^|;\\s*)' + name.replace(/([.$?*|{}()\[\]\\\/+^])/g, '\\$1') + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
}

export function setCookie(name, value, days = 30) {
    const maxAge = days * 24 * 60 * 60;
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

export function deleteCookie(name) {
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function getStoredToken() {
    let token = null;
    try { token = localStorage.getItem('flashfix.authToken'); } catch (_) {}
    if (!token) {
        token = getCookie('flashfix_token');
        if (token) {
            try { localStorage.setItem('flashfix.authToken', token); } catch (_) {}
        }
    } else {
        if (!getCookie('flashfix_token')) {
            setCookie('flashfix_token', token, 30);
        }
    }
    return token;
}

export function storeSessionToken(token) {
    if (!token) return;
    try { localStorage.setItem('flashfix.authToken', token); } catch (_) {}
    setCookie('flashfix_token', token, 30);
}

export function clearSessionToken() {
    try { localStorage.removeItem('flashfix.authToken'); } catch (_) {}
    deleteCookie('flashfix_token');
}

// ─── HTTP helper ─────────────────────────────────────────────────────────────
let unauthorizedDebounceTimer = null;
function notifyUnauthorized() {
    if (unauthorizedDebounceTimer) return;
    unauthorizedDebounceTimer = setTimeout(() => {
        unauthorizedDebounceTimer = null;
    }, 1500);
    window.dispatchEvent(new CustomEvent('flashfix:unauthorized'));
}

async function req(method, path, body) {
    const opts = {
        method,
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }
    };
    if (body !== undefined) opts.body = JSON.stringify(body);

    // Inject session token if present (from localStorage or cookie)
    const token = getStoredToken();
    if (token) {
        opts.headers['Authorization'] = `Bearer ${token}`;
    }

    let res;
    try {
        res = await fetch(BASE + path, opts);
    } catch (netErr) {
        const error = new Error('No se pudo conectar con el servidor.');
        error.isNetworkError = true;
        throw error;
    }

    if (res.status === 401) {
        notifyUnauthorized();
        const err = new Error('Sesión expirada o no autorizada.');
        err.isAuthError = true;
        err.status = 401;
        throw err;
    }

    const json = await res.json().catch(() => ({ ok: false, message: 'Error en la respuesta del servidor.' }));

    if (!json.ok) {
        const error = new Error(json.message || 'Error desconocido del servidor.');
        if (json.code) error.code = json.code;
        throw error;
    }
    return json.data;
}

const get  = (path) => req('GET', path);
const post = (path, body) => req('POST', path, body);
const put  = (path, body) => req('PUT', path, body);
const del  = (path) => req('DELETE', path);

// ─── Download helper (for PDFs) ───────────────────────────────────────────
function downloadBlob(path, filename) {
    const token = getStoredToken();
    const headers = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    return fetch(BASE + path, { headers, credentials: 'same-origin' })
        .then(res => {
            if (res.status === 401) {
                notifyUnauthorized();
                throw new Error('Sesión expirada o no autorizada.');
            }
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
        getByFolio:     (folio) => get(`/api/orders/folio/${encodeURIComponent(folio)}`),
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
        restore:        (id) => post(`/api/orders/${id}/restore`),
        onPatternCaptured: (callback) => onWsEvent('orders:pattern_captured', callback)
    },

    // Sales
    sales: {
        list:           (filters) => get(`/api/sales?${new URLSearchParams(filters || {})}`),
        get:            (id) => get(`/api/sales/${id}`),
        create:         (data) => post('/api/sales', data),
        cancel:         (id, reason, options) => post(`/api/sales/${id}/cancel`, { reason, ...(options || {}) }),
        createReturn:   (saleId, payload) => post(`/api/sales/${saleId}/returns`, payload),
        generateTicket: (sale) => downloadBlob(`/api/sales/${sale.id}/ticket-pdf`, `Ticket_${sale.folio}.pdf`),
        printThermal:   async (sale, options = {}) => {
            const token = getStoredToken();
            const widthParam = options.format === 'thermal58' ? '58' : '80';
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const res = await fetch(`${BASE}/api/sales/${sale.id}/thermal-html?width=${widthParam}`, { headers, credentials: 'same-origin' });
            if (!res.ok) throw new Error('No se pudo cargar el ticket térmico.');
            const html = await res.text();
            const win = window.open('', '_blank', 'width=360,height=640');
            if (!win) throw new Error('Permite las ventanas emergentes para imprimir.');
            win.document.write(html);
            win.document.close();
            setTimeout(() => { win.focus(); win.print(); }, 250);
            return true;
        },
        openWhatsApp:   () => { showToast('WhatsApp no disponible en el cliente web.', 'warning'); return Promise.reject(new Error('Not available')); },
        updateNote:     (id, note) => put(`/api/sales/${id}/note`, { note })
    },

    printers: {
        list: () => Promise.resolve([])
    },

    cashShift: {
        getActive:      () => get('/api/cash-shifts/active'),
        list:           (limit = 30) => get(`/api/cash-shifts?limit=${limit}`),
        open:           (data) => post('/api/cash-shifts/open', data),
        addMovement:    (data) => post('/api/cash-shifts/movement', data),
        getSummary:     (id) => get(`/api/cash-shifts/${id}/summary`),
        close:          (data) => post('/api/cash-shifts/close', data),
        generateCutPdf: (id) => downloadBlob(`/api/cash-shifts/${id}/cut-pdf`, `Corte_Caja_T${id}.pdf`)
    },

    customers: {
        list:       (filters) => get(`/api/customers?${new URLSearchParams(filters || {})}`),
        get:        (id) => get(`/api/customers/${id}`),
        create:     (data) => post('/api/customers', data),
        update:     (id, data) => put(`/api/customers/${id}`, data),
        delete:     (id) => del(`/api/customers/${id}`),
        addPayment: (customerId, payload) => post(`/api/customers/${customerId}/payments`, payload)
    },

    posDisplay: {
        update: (payload) => post('/api/pos/display', payload).catch(() => {})
    },

    app: {
        isFullscreen: () => Promise.resolve(Boolean(document.fullscreenElement)),
        setFullscreen: async (fullscreen) => {
            try {
                if (fullscreen && !document.fullscreenElement) {
                    await document.documentElement.requestFullscreen();
                } else if (!fullscreen && document.fullscreenElement) {
                    await document.exitFullscreen();
                }
            } catch (_) {}
            return Boolean(document.fullscreenElement);
        },
        toggleFullscreen: async () => {
            try {
                if (document.fullscreenElement) {
                    await document.exitFullscreen();
                } else {
                    await document.documentElement.requestFullscreen();
                }
            } catch (_) {}
            return Boolean(document.fullscreenElement);
        }
    },

    // Quotations
    quotations: {
        list:           (filters) => get(`/api/quotations?${new URLSearchParams(filters || {})}`),
        get:            (id) => get(`/api/quotations/${id}`),
        create:         (data) => post('/api/quotations', data),
        update:         (id, data) => put(`/api/quotations/${id}`, data),
        delete:         (id) => del(`/api/quotations/${id}`),
        convert:        (id, orderId) => post(`/api/quotations/${id}/convert`, { orderId }),
        openWhatsApp:   async (quotation) => {
            try {
                const res = await get(`/api/quotations/${quotation.id}/whatsapp`);
                if (res?.url) {
                    window.open(res.url, '_blank');
                    return res.url;
                }
            } catch (_) {}
            showToast('No se pudo generar enlace de WhatsApp.', 'warning');
            return null;
        },
        getWhatsAppLink: (quotation) => get(`/api/quotations/${quotation.id}/whatsapp`).then(r => r?.url),
        generateTicket: (quotation) => downloadBlob(`/api/quotations/${quotation.id}/ticket-pdf`, `Cotizacion_${quotation.folio}.pdf`)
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

    // PDF
    pdf: {
        generate: (order) => downloadBlob(`/api/orders/${order.id}/pdf`, `Nota_Entrega_${order.folio}.pdf`)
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

    // Evidence Capture
    evidenceCapture: {
        start:         (orderId) => post(`/api/evidence/${orderId}/start`),
        getInfo:       (orderId) => get(`/api/evidence/${orderId}/info`),
        close:         (orderId) => post(`/api/evidence/${orderId}/close`),
        deletePhoto:   (photoId) => del(`/api/evidence/photo/${photoId}`),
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
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            };
            try {
                const res = await fetch(BASE + '/api/auth/login', opts);
                const json = await res.json().catch(() => ({ ok: false, message: 'Respuesta inválida del servidor.' }));
                if (json?.ok && json?.data?.token) {
                    storeSessionToken(json.data.token);
                }
                return json;
            } catch (netErr) {
                return { ok: false, isNetworkError: true, message: 'No se pudo conectar con el servidor.' };
            }
        },
        checkSession: async () => {
            const token = getStoredToken();
            if (!token) return { ok: true, data: { valid: false } };
            const opts = {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
            };
            try {
                const res = await fetch(BASE + '/api/auth/check-session', opts);
                if (res.status === 401) {
                    clearSessionToken();
                    return { ok: true, data: { valid: false } };
                }
                if (!res.ok) {
                    return { ok: false, isNetworkError: true, data: { valid: null } };
                }
                const json = await res.json().catch(() => ({ ok: false, isNetworkError: true, data: { valid: null } }));
                if (json?.data?.valid) {
                    // Refrescar sincronización de cookie y localStorage
                    storeSessionToken(token);
                } else if (json?.data?.valid === false) {
                    clearSessionToken();
                }
                return json;
            } catch (netErr) {
                return { ok: false, isNetworkError: true, data: { valid: null } };
            }
        },
        logout: async () => {
            const token = getStoredToken();
            clearSessionToken();
            if (token) {
                try {
                    await fetch(BASE + '/api/auth/logout', {
                        method: 'POST',
                        credentials: 'same-origin',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
                    });
                } catch (_) {}
            }
            return { ok: true };
        },
        getStoredToken,
        storeSessionToken,
        clearSessionToken,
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
 'quotations:created', 'quotations:updated', 'quotations:deleted',
 'settings:updated'].forEach(evt => {
    onWsEvent(evt, (data) => {
        if (window.app && typeof window.app.onServerUpdate === 'function') {
            window.app.onServerUpdate(evt, data);
        }
    });
});

export default api;
