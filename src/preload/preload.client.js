const { contextBridge, ipcRenderer, shell } = require('electron');

const config = ipcRenderer.sendSync('config:getSync');
const BASE = (config.remote_server_url || '').replace(/\/$/, '');

// ─── WebSocket ──────────────────────────────────────────────────────────────
let ws = null;
const wsListeners = {};

function connectWs() {
    if (!BASE) return;
    
    // Convert http:// to ws:// and https:// to wss://
    const wsUrl = BASE.replace(/^http/, 'ws');
    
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

function onWsEvent(event, callback) {
    if (!wsListeners[event]) wsListeners[event] = [];
    wsListeners[event].push(callback);
}

function updateWsStatusBar(state) {
    const bar = document.getElementById('ws-status-bar');
    const text = document.getElementById('ws-status-text');
    if (!bar || !text) return;

    bar.className = `ws-status-bar ws-${state}`;
    if (state === 'connected') {
        text.textContent = '✓ Conectado al servidor remoto';
        setTimeout(() => {
            if (bar.classList.contains('ws-connected')) {
                bar.className = 'ws-status-bar';
            }
        }, 2000);
    } else if (state === 'reconnecting') {
        text.textContent = 'Reconectando con el servidor remoto...';
    } else {
        text.textContent = 'Sin conexión con el servidor remoto';
    }
}

// ─── HTTP helper ─────────────────────────────────────────────────────────────
async function req(method, path, body) {
    const opts = {
        method,
        headers: { 'Content-Type': 'application/json' }
    };
    if (body !== undefined) opts.body = JSON.stringify(body);

    const res = await fetch(BASE + path, opts);
    const json = await res.json().catch(() => ({ ok: false, message: 'Error en la respuesta del servidor.' }));

    if (!json.ok) throw new Error(json.message || 'Error desconocido del servidor.');
    return json.data;
}

const get  = (path) => req('GET', path);
const post = (path, body) => req('POST', path, body);
const put  = (path, body) => req('PUT', path, body);
const del  = (path) => req('DELETE', path);

function showToast(message, type = 'info', duration = 4000) {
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

// ─── Download helper (for PDFs) ───────────────────────────────────────────
function downloadBlob(path, filename) {
    const a = document.createElement('a');
    a.href = BASE + path;
    a.download = filename || 'archivo.pdf';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 1000);
    return Promise.resolve(path);
}

const api = {
    runtime: { isDev: false },

    settings: {
        getAppSettings: () => get('/api/settings'),
        update: (updates) => put('/api/settings', updates)
    },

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

    sales: {
        list:           (filters) => get(`/api/sales?${new URLSearchParams(filters || {})}`),
        get:            (id) => get(`/api/sales/${id}`),
        create:         (data) => post('/api/sales', data),
        cancel:         (id, reason) => post(`/api/sales/${id}/cancel`, { reason }),
        generateTicket: (sale) => downloadBlob(`/api/sales/${sale.id}/ticket-pdf`, `Ticket_${sale.folio}.pdf`),
        openWhatsApp:   (sale) => {
             // Let's use the local whatsapp link generation or let the server do it?
             // Since we have shell.openExternal in electron client, we can just fetch the WhatsApp API link if we added an endpoint,
             // or we can just say not available via remote.
             showToast('WhatsApp no disponible en modo cliente remoto.', 'warning'); 
             return Promise.reject(new Error('Not available'));
        },
        updateNote:     (id, note) => put(`/api/sales/${id}/note`, { note })
    },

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

    inventoryServer: {
        start:     () => post('/api/inventory-server/start'),
        stop:      () => post('/api/inventory-server/stop'),
        getStatus: () => get('/api/inventory-server/status')
    },

    appServer: {
        start:     () => { showToast('Acción no disponible en modo cliente remoto.', 'warning'); },
        stop:      () => { showToast('Acción no disponible en modo cliente remoto.', 'warning'); },
        getStatus: () => Promise.resolve({ active: true, baseUrl: BASE, localIp: 'remote' })
    },

    stats: {
        getDashboardStats: () => get('/api/stats/dashboard')
    },

    reports: {
        generate:   (params) => get(`/api/reports?${new URLSearchParams(params || {})}`),
        exportPdf:  (reportData) => post('/api/reports/pdf', reportData).catch(() => {
            showToast('Generando PDF...', 'info');
            return fetch(BASE + '/api/reports/pdf', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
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

    qr: {
        generate:        (folio) => get(`/api/orders/${folio}/qr`),
        generateGeneric: (text) => get(`/api/qr/generic?text=${encodeURIComponent(text)}`)
    },

    whatsapp: {
        open: () => { showToast('WhatsApp no disponible en modo cliente remoto.', 'warning'); }
    },

    pdf: {
        generate: () => { showToast('PDFs se generan desde el servidor.', 'warning'); return Promise.resolve(null); }
    },

    backup: {
        getSettings:    () => Promise.resolve({ auto_enabled: false, max_backups: 10, destination: '' }),
        updateSettings: () => { showToast('Configuración de backups disponible solo en el servidor.', 'warning'); return Promise.resolve({}); },
        createBackup:   () => { showToast('Los backups solo pueden crearse desde el servidor.', 'warning'); return Promise.resolve({}); },
        listBackups:    () => Promise.resolve([]),
        restoreBackup:  () => { showToast('La restauración solo está disponible en el servidor.', 'warning'); return Promise.resolve({}); },
        deleteBackup:   () => { showToast('Eliminar backups solo está disponible en el servidor.', 'warning'); return Promise.resolve({}); },
        pruneOldBackups:() => Promise.resolve(0),
        chooseDestination: () => Promise.resolve(null),
        exportData:     () => { showToast('Exportar datos solo disponible en el servidor.', 'warning'); return Promise.resolve({ canceled: true }); },
        importData:     () => { showToast('Importar datos solo disponible en el servidor.', 'warning'); return Promise.resolve({ canceled: true }); },
        onStatus:       () => {}
    },

    maintenance: {
        getCounts:            () => get('/api/maintenance/counts').catch(() => ({ orders: 0, sales: 0 })),
        clearOrdersAndSales:  () => { showToast('Esta acción solo está disponible en el servidor.', 'warning'); return Promise.resolve({ orders: 0, sales: 0 }); }
    },

    evidenceCapture: {
        start:  () => { showToast('Captura de evidencia remota no soportada.', 'warning'); return Promise.resolve(null); },
        getInfo:       () => Promise.resolve({ all_photos: [] }),
        close:  () => Promise.resolve(null),
        deletePhoto:   () => Promise.resolve(null),
        openFolder:    () => { showToast('Abrir carpeta solo disponible en el servidor.', 'warning'); return Promise.resolve(null); }
    },

    files: {
        uploadEvidence: () => { showToast('Sube fotos usando el botón de archivo.', 'info'); return Promise.resolve(null); },
        getEvidence:    () => Promise.resolve([]),
        deleteEvidence: () => Promise.resolve(null)
    },

    system: {
        openExternal: (url) => shell.openExternal(url)
    },

    app: {
        relaunch: () => ipcRenderer.invoke('app:relaunch')
    },
    
    config: {
        get: () => ipcRenderer.invoke('config:get'),
        save: (newConfig) => ipcRenderer.invoke('config:save', newConfig)
    }
};

contextBridge.exposeInMainWorld('api', api);

connectWs();

['orders:created', 'orders:updated', 'sales:created', 'sales:updated',
 'inventory:created', 'inventory:updated', 'inventory:deleted',
 'settings:updated'].forEach(evt => {
    onWsEvent(evt, (data) => {
        if (window.app && typeof window.app.onServerUpdate === 'function') {
            window.app.onServerUpdate(evt, data);
        }
    });
});
