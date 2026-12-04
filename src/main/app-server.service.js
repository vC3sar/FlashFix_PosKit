const path = require('path');
const os = require('os');
const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');

const ordersService = require('./orders.service');
const salesService = require('./sales.service');
const quotationsService = require('./quotations.service');
const inventoryService = require('./inventory.service');
const inventoryServerService = require('./inventory-server.service');
const settingsService = require('./settings.service');
const statsService = require('./stats.service');
const reportsService = require('./reports.service');
const qrService = require('./qr.service');
const cashShiftService = require('./cash-shift.service');
const customersService = require('./customers.service');
const maintenanceService = require('./maintenance.service');
const backupService = require('./backup.service');
const loggerService = require('./logger.service');
const { generatePdf } = require('./pdf.service');
const evidenceServerService = require('./evidence-server.service');
const evidenceSessionService = require('./evidence-session.service');
const evidencePhotoService = require('./evidence-photo.service');
const sessionService = require('./session.service');

let server = null;
let wss = null;
let appInstance = null;
let httpServer = null;
let serverPort = 3861;
let serverBaseUrl = null;
let sessionCleanupInterval = null;
const posDisplays = new Map();

function updatePosDisplay(payload = {}) {
    const terminalId = String(payload.terminal_id || 'default').trim().slice(0, 48) || 'default';
    const terminalName = String(payload.terminal_name || terminalId).trim().slice(0, 60) || terminalId;
    const state = {
        ...payload,
        terminal_id: terminalId,
        terminal_name: terminalName,
        updated_at: Date.now()
    };
    posDisplays.set(terminalId, state);
    broadcast('pos:display_update', state);
    return state;
}

function getPosDisplaysList() {
    const cutoff = Date.now() - 12 * 60 * 60 * 1000;
    const list = [];
    for (const [id, st] of posDisplays.entries()) {
        if ((st.updated_at || 0) < cutoff) {
            posDisplays.delete(id);
            continue;
        }
        list.push({
            terminal_id: st.terminal_id,
            terminal_name: st.terminal_name,
            updated_at: st.updated_at,
            count: st.count || 0,
            total: st.total || 0
        });
    }
    list.sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0));
    return list;
}

function getLocalIPv4() {
    const nets = os.networkInterfaces();
    const preferred = [];
    const fallback = [];

    for (const [name, entries] of Object.entries(nets)) {
        for (const net of entries || []) {
            if (net.family !== 'IPv4' || net.internal) continue;
            const item = { name, address: net.address };
            if (/wi-?fi|wireless|wlan/i.test(name)) {
                preferred.push(item);
            } else {
                fallback.push(item);
            }
        }
    }

    return (preferred[0] || fallback[0] || null)?.address || '127.0.0.1';
}

function buildBaseUrl(port) {
    return `http://${getLocalIPv4()}:${port}`;
}

// Broadcast a message to all connected WebSocket clients and Electron windows
function broadcast(event, data) {
    if (wss) {
        const msg = JSON.stringify({ event, data });
        wss.clients.forEach(client => {
            if (client.readyState === 1 /* OPEN */) {
                try { client.send(msg); } catch (_) {}
            }
        });
    }
    try {
        const { BrowserWindow } = require('electron');
        BrowserWindow.getAllWindows().forEach(win => {
            if (!win.isDestroyed()) win.webContents.send(event, data);
        });
    } catch (e) {
        // Ignorar si electron no está disponible
    }
}

function wrap(fn) {
    return async (req, res) => {
        try {
            const result = await fn(req, res);
            if (!res.headersSent) {
                res.json({ ok: true, data: result });
            }
        } catch (err) {
            if (!res.headersSent) {
                res.status(400).json({ ok: false, message: err.message });
            }
        }
    };
}

async function startAppServer(options = {}) {
    // Inicializar logger para el Web Dashboard
    loggerService.initLogger();
    loggerService.setBroadcastCallback((evt, data) => broadcast(evt, data));

    // Clean up accidental empty orders caused by the old getCounts bug
    try {
        const { getDb } = require('./database');
        const db = getDb();
        if (db) {
            db.prepare("DELETE FROM orders WHERE customer_name IS NULL OR TRIM(customer_name) = ''").run();
        }
    } catch (e) {
        console.error('Error cleaning empty orders:', e);
    }

    // Clean up expired web sessions
    try {
        sessionService.cleanExpiredSessions();
        if (!sessionCleanupInterval) {
            // Clean up expired sessions every 6 hours
            sessionCleanupInterval = setInterval(() => {
                sessionService.cleanExpiredSessions();
            }, 6 * 60 * 60 * 1000);
        }
    } catch (e) {
        console.error('Error cleaning expired sessions on startup:', e);
    }

    if (server) {
        return { port: serverPort, baseUrl: serverBaseUrl };
    }

    serverPort = options.port || serverPort;
    appInstance = express();
    appInstance.use(express.json({ limit: '10mb' }));
    appInstance.use(express.urlencoded({ extended: true }));

    // Parser de cookies simple y sin dependencias externas
    function parseCookies(cookieHeader) {
        const list = {};
        if (!cookieHeader) return list;
        cookieHeader.split(';').forEach(cookie => {
            const parts = cookie.split('=');
            if (parts.length >= 2) {
                const name = parts[0].trim();
                const val = parts.slice(1).join('=').trim();
                try {
                    list[name] = decodeURIComponent(val);
                } catch (_) {
                    list[name] = val;
                }
            }
        });
        return list;
    }

    appInstance.use((req, res, next) => {
        req.cookies = parseCookies(req.headers.cookie);
        next();
    });

    // Manejo limpio de errores de sintaxis en JSON malformado
    appInstance.use((err, req, res, next) => {
        if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
            return res.status(400).json({ ok: false, message: 'JSON malformado en la petición.' });
        }
        next(err);
    });

    // CORS for network clients (con soporte de cookies / credenciales)
    appInstance.use((req, res, next) => {
        const origin = req.headers.origin || '*';
        res.header('Access-Control-Allow-Origin', origin);
        res.header('Access-Control-Allow-Credentials', 'true');
        res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Cookie');
        if (req.method === 'OPTIONS') return res.sendStatus(204);
        next();
    });

    // ─── Auth middleware ──────────────────────────────────────────────────────
    appInstance.use((req, res, next) => {
        // Only protect /api/ routes, skip the auth endpoints themselves
        if (!req.path.startsWith('/api/')) return next();
        if (req.path === '/api/auth/login') return next();
        if (req.path === '/api/auth/check-session') return next();
        if (req.path === '/api/settings/public') return next();
        if (req.path === '/api/pos/displays') return next();
        if (req.path.match(/^\/api\/orders\/[^\/]+\/pattern$/)) return next();
        if (req.path.match(/^\/api\/pattern\/session\//)) return next();

        const authHeader = req.headers['authorization'] || '';
        let token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
        
        // Soporte dual: si no viene en cabecera Bearer, leer de cookies
        if (!token && req.cookies && req.cookies.flashfix_token) {
            token = req.cookies.flashfix_token;
        }

        if (!token && req.query.token) {
            token = req.query.token;
        }

        if (token) {
            const session = sessionService.validateSession(token);
            if (session) {
                req.session = session;
                return next();
            }
        }
        return res.status(401).json({ ok: false, code: 'UNAUTHORIZED', message: 'No autorizado. Inicia sesión.' });
    });

    // ─── API: Auth ────────────────────────────────────────────────────────────
    appInstance.post('/api/auth/login', (req, res) => {
        try {
            const configService = require('./config.service');
            const config = configService.getAppConfig();
            const validUser = config.superadmin_user || 'admin';
            const validPass = config.superadmin_password || 'admin';
            const { username, password } = req.body || {};
            if (username === validUser && password === validPass) {
                const userAgent = req.headers['user-agent'] || '';
                // Multisesión: genera un nuevo token independiente para este dispositivo/navegador
                const session = sessionService.createSession(validUser, userAgent);

                // Guardar en cookies persistentes (30 días)
                const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
                const cookieParts = [
                    `flashfix_token=${encodeURIComponent(session.token)}`,
                    'Path=/',
                    `Max-Age=${30 * 24 * 60 * 60}`,
                    'SameSite=Lax'
                ];
                if (isHttps) cookieParts.push('Secure');

                res.setHeader('Set-Cookie', cookieParts.join('; '));

                return res.json({
                    ok: true,
                    data: {
                        token: session.token,
                        username: session.username,
                        expires_at: session.expires_at
                    }
                });
            }
            return res.status(401).json({ ok: false, code: 'INVALID_CREDENTIALS', message: 'Usuario o contraseña incorrectos.' });
        } catch (e) {
            res.status(500).json({ ok: false, message: e.message });
        }
    });

    appInstance.post('/api/auth/check-session', (req, res) => {
        const authHeader = req.headers['authorization'] || '';
        let token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
        if (!token && req.cookies && req.cookies.flashfix_token) {
            token = req.cookies.flashfix_token;
        }
        if (!token && req.query.token) {
            token = req.query.token;
        }

        if (token) {
            const session = sessionService.validateSession(token);
            if (session) {
                return res.json({
                    ok: true,
                    data: {
                        valid: true,
                        username: session.username,
                        expires_at: session.expires_at
                    }
                });
            }
        }
        return res.json({ ok: true, data: { valid: false } });
    });

    appInstance.post('/api/auth/logout', (req, res) => {
        const authHeader = req.headers['authorization'] || '';
        let token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
        if (!token && req.cookies && req.cookies.flashfix_token) {
            token = req.cookies.flashfix_token;
        }
        if (token) {
            sessionService.deleteSession(token);
        }
        res.setHeader('Set-Cookie', 'flashfix_token=; Path=/; Max-Age=0; SameSite=Lax');
        return res.json({ ok: true });
    });

    appInstance.post('/api/auth/change-credentials', wrap((req) => {
        const configService = require('./config.service');
        const { username, password } = req.body || {};
        if (!username || !password) throw new Error('El usuario y la contraseña son obligatorios.');
        // Invalidate old sessions when changing security credentials
        sessionService.deleteAllSessionsForUser(String(username).trim());
        return configService.saveAppConfig({
            superadmin_user: String(username).trim(),
            superadmin_password: String(password)
        });
    }));

    appInstance.get('/api/auth/username', wrap(() => {
        const configService = require('./config.service');
        const config = configService.getAppConfig();
        return { username: config.superadmin_user || 'admin' };
    }));

    // ─── Static Files ─────────────────────────────────────────────────────────
    const clientDir = path.join(__dirname, '../client-http');
    appInstance.use(express.static(clientDir));

    appInstance.get('/api/settings/public', wrap(() => {
        const settings = settingsService.getAppSettings();
        return {
            business_name: settings.business_name,
            business_logo: settings.business_logo,
            theme_mode: settings.theme_mode
        };
    }));
    appInstance.get('/api/settings', wrap(() => settingsService.getAppSettings()));
    appInstance.put('/api/settings', wrap(req => {
        const result = settingsService.updateAppSettings(req.body);
        broadcast('settings:updated', result);
        return result;
    }));

    // ─── API: Stats / Dashboard ───────────────────────────────────────────────
    appInstance.get('/api/stats/dashboard', wrap(() => statsService.getDashboardStats()));

    // ─── API: Reports ─────────────────────────────────────────────────────────
    appInstance.get('/api/reports', wrap(req => reportsService.getReportData(req.query)));

    appInstance.post('/api/reports/pdf', async (req, res) => {
        try {
            const filePath = await reportsService.generateReportPdf(req.body);
            res.download(filePath);
        } catch (err) {
            res.status(400).json({ ok: false, message: err.message });
        }
    });

    // ─── API: Orders ──────────────────────────────────────────────────────────
    appInstance.get('/api/orders', wrap(req => {
        const result = ordersService.listOrders(req.query);
        result.data = result.data.map(o => ({
            ...o,
            warranty_status: ordersService.calculateWarrantyStatus(o)
        }));
        return result;
    }));

    appInstance.get('/api/orders/:id/pdf', async (req, res) => {
        try {
            const order = ordersService.getOrderById(Number(req.params.id));
            if (!order) return res.status(404).json({ ok: false, message: 'Orden no encontrada.' });
            
            const filePath = await generatePdf(order);
            res.download(filePath);
        } catch (err) {
            res.status(500).json({ ok: false, message: err.message });
        }
    });

    appInstance.get('/api/orders/folio/:folio', wrap(req => {
        const clean = String(req.params.folio || '').trim().toUpperCase();
        const order = ordersService.getOrderByFolio(clean);
        if (!order) throw new Error('Orden no encontrada.');
        order.warranty_status = ordersService.calculateWarrantyStatus(order);
        return order;
    }));

    appInstance.get('/api/orders/:id', wrap(req => {
        const order = ordersService.getOrderById(Number(req.params.id));
        if (!order) throw new Error('Orden no encontrada.');
        order.warranty_status = ordersService.calculateWarrantyStatus(order);
        return order;
    }));

    appInstance.post('/api/orders', wrap(req => {
        const order = ordersService.createOrder(req.body);
        broadcast('orders:created', order);
        return order;
    }));

    appInstance.put('/api/orders/:id', wrap(req => {
        const order = ordersService.updateOrder(Number(req.params.id), req.body);
        broadcast('orders:updated', order);
        return order;
    }));

    appInstance.post('/api/orders/:folio/pattern', wrap(req => {
        const folio = req.params.folio;
        const { unlock_pattern } = req.body;

        // Si la orden ya existe, persistir el patrón
        const order = ordersService.getOrderByFolio(folio);
        if (order) {
            ordersService.updateOrder(order.id, { unlock_pattern });
        }
        broadcast('orders:pattern_captured', { folio, unlock_pattern });
        return { success: true };
    }));

    // ─── Captura de Patrón por Sesión (sin login) ─────────────────────────────
    // Ruta nueva: el QR apunta a /patron/session/:sessionId
    // así cada formulario tiene su sesión única e independiente
    appInstance.get('/patron/session/:sessionId', (req, res) => {
        const sessionId = req.params.sessionId;
        const htmlPath = path.join(__dirname, '../client-http/pattern.html');
        if (require('fs').existsSync(htmlPath)) {
            res.sendFile(htmlPath);
        } else {
            res.status(404).send('Página de patrón no encontrada.');
        }
    });

    appInstance.post('/api/pattern/session/:sessionId', (req, res) => {
        const { sessionId } = req.params;
        const { unlock_pattern } = req.body;
        if (!unlock_pattern) {
            return res.status(400).json({ ok: false, message: 'Patrón vacío.' });
        }
        broadcast('orders:pattern_captured', { sessionId, unlock_pattern });
        res.json({ ok: true });
    });

    appInstance.post('/api/orders/:id/deliver', wrap(req => {
        const order = ordersService.deliverOrder(Number(req.params.id));
        broadcast('orders:updated', order);
        return order;
    }));

    appInstance.post('/api/orders/:id/payoff', wrap(req => {
        const order = ordersService.payOffOrder(Number(req.params.id));
        broadcast('orders:updated', order);
        return order;
    }));

    appInstance.post('/api/orders/:id/archive', wrap(req => {
        const order = ordersService.archiveOrder(Number(req.params.id));
        broadcast('orders:updated', order);
        return order;
    }));

    appInstance.post('/api/orders/:id/trash', wrap(req => {
        const order = ordersService.trashOrder(Number(req.params.id));
        broadcast('orders:updated', order);
        return order;
    }));

    appInstance.post('/api/orders/:id/restore', wrap(req => {
        const order = ordersService.restoreOrder(Number(req.params.id));
        broadcast('orders:updated', order);
        return order;
    }));

    appInstance.post('/api/orders/:id/refresh-warranty', wrap(req => {
        const order = ordersService.refreshWarrantyForOrder(Number(req.params.id));
        broadcast('orders:updated', order);
        return order;
    }));

    appInstance.get('/api/orders/:id/payments', wrap(req =>
        ordersService.listPaymentsForOrder(Number(req.params.id))
    ));

    // ─── API: Evidence ────────────────────────────────────────────────────────
    appInstance.get('/api/evidence/:id/info', wrap(req => {
        const orderId = Number(req.params.id);
        const snapshot = evidenceServerService.getCaptureSnapshotForOrder(orderId);
        return {
            ...snapshot,
            all_photos: evidencePhotoService.getOrderEvidencePhotos(orderId)
        };
    }));

    appInstance.post('/api/evidence/:id/start', wrap(req => {
        return evidenceServerService.startCaptureForOrder(Number(req.params.id));
    }));

    appInstance.post('/api/evidence/:id/close', wrap(req => {
        return evidenceSessionService.closeLatestSession(Number(req.params.id));
    }));

    appInstance.delete('/api/evidence/photo/:photoId', wrap(req => {
        return evidencePhotoService.deleteEvidencePhoto(Number(req.params.photoId));
    }));

    appInstance.post('/api/orders/:id/payments', wrap(req => {
        const order = ordersService.addPayment(Number(req.params.id), req.body);
        broadcast('orders:updated', order);
        return order;
    }));

    appInstance.put('/api/orders/:id/payments/:paymentId', wrap(req => {
        const order = ordersService.updatePayment(
            Number(req.params.id),
            Number(req.params.paymentId),
            req.body
        );
        broadcast('orders:updated', order);
        return order;
    }));

    // QR for orders
    appInstance.get('/api/orders/:folio/qr', async (req, res) => {
        try {
            const dataUrl = await qrService.generateOrderQR(req.params.folio);
            res.json({ ok: true, data: dataUrl });
        } catch (err) {
            res.status(400).json({ ok: false, message: err.message });
        }
    });

    // ─── API: Sales ───────────────────────────────────────────────────────────
    appInstance.get('/api/sales', wrap(req => salesService.listSales(req.query)));
    appInstance.get('/api/sales/:id', wrap(req => {
        const sale = salesService.getSaleById(Number(req.params.id));
        if (!sale) throw new Error('Venta no encontrada.');
        return sale;
    }));

    appInstance.post('/api/sales', wrap(req => {
        const sale = salesService.createSale(req.body);
        broadcast('sales:created', sale);
        return sale;
    }));

    appInstance.post('/api/sales/:id/cancel', wrap(req => {
        const sale = salesService.cancelSale(Number(req.params.id), req.body.reason, {
            restock: req.body?.restock
        });
        broadcast('sales:updated', sale);
        return sale;
    }));

    appInstance.post('/api/sales/:id/returns', wrap(req => {
        const sale = salesService.createSaleReturn(Number(req.params.id), req.body);
        broadcast('sales:updated', sale);
        return sale;
    }));

    appInstance.get('/api/sales/:id/thermal-html', (req, res) => {
        try {
            const sale = salesService.getSaleById(Number(req.params.id));
            if (!sale) return res.status(404).send('Venta no encontrada.');
            const appSettings = settingsService.getAppSettings();
            const widthMm = req.query.width === '58' || appSettings.ticket_format === 'thermal58' ? 58 : 80;
            res.type('html').send(salesService.generateThermalTicketHtml(sale, widthMm));
        } catch (err) {
            res.status(400).send(err.message);
        }
    });

    // ─── API: Cash Shifts ─────────────────────────────────────────────────────
    appInstance.get('/api/cash-shifts', wrap(req => cashShiftService.listShifts(req.query.limit)));
    appInstance.get('/api/cash-shifts/active', wrap(() => cashShiftService.getActiveShift()));
    appInstance.post('/api/cash-shifts/open', wrap(req => cashShiftService.openShift(req.body)));
    appInstance.post('/api/cash-shifts/movement', wrap(req => cashShiftService.addMovement(req.body)));
    appInstance.get('/api/cash-shifts/:id/summary', wrap(req => cashShiftService.getShiftSummary(Number(req.params.id))));
    appInstance.post('/api/cash-shifts/close', wrap(req => cashShiftService.closeShift(req.body)));
    appInstance.get('/api/cash-shifts/:id/cut-pdf', async (req, res) => {
        try {
            const filePath = await cashShiftService.generateShiftCutPdf(Number(req.params.id));
            res.download(filePath);
        } catch (err) {
            res.status(400).json({ ok: false, message: err.message });
        }
    });

    // ─── API: Customers ───────────────────────────────────────────────────────
    appInstance.get('/api/customers', wrap(req => customersService.listCustomers(req.query)));
    appInstance.get('/api/customers/:id', wrap(req => {
        const customer = customersService.getCustomerById(Number(req.params.id));
        if (!customer) throw new Error('Cliente no encontrado.');
        return customer;
    }));
    appInstance.post('/api/customers', wrap(req => customersService.createCustomer(req.body)));
    appInstance.put('/api/customers/:id', wrap(req => customersService.updateCustomer(Number(req.params.id), req.body)));
    appInstance.delete('/api/customers/:id', wrap(req => customersService.deleteCustomer(Number(req.params.id))));
    appInstance.post('/api/customers/:id/payments', wrap(req => customersService.addCustomerPayment(Number(req.params.id), req.body)));

    // ─── API: Customer Display ────────────────────────────────────────────────
    appInstance.get('/api/pos/displays', wrap(req => {
        const terminals = getPosDisplaysList();
        const tid = String(req.query.terminal || '').trim();
        if (tid) {
            return {
                terminal: posDisplays.get(tid) || null,
                terminals
            };
        }
        return { terminals };
    }));

    appInstance.post('/api/pos/display', wrap(req => {
        updatePosDisplay(req.body || {});
        return { ok: true };
    }));

    appInstance.put('/api/sales/:id/note', wrap(req => {
        const sale = salesService.updateSaleNote(Number(req.params.id), req.body.note);
        broadcast('sales:updated', sale);
        return sale;
    }));

    appInstance.get('/api/sales/:id/ticket-pdf', async (req, res) => {
        try {
            const sale = salesService.getSaleById(Number(req.params.id));
            if (!sale) return res.status(404).json({ ok: false, message: 'Venta no encontrada.' });
            const filePath = await salesService.generateSaleTicket(sale);
            res.download(filePath);
        } catch (err) {
            res.status(400).json({ ok: false, message: err.message });
        }
    });

    // ─── API: Quotations ────────────────────────────────────────────────────
    appInstance.get('/api/quotations', wrap(req => quotationsService.listQuotations(req.query)));
    appInstance.get('/api/quotations/:id', wrap(req => {
        const quotation = quotationsService.getQuotationById(Number(req.params.id));
        if (!quotation) throw new Error('Cotización no encontrada.');
        return quotation;
    }));
    appInstance.post('/api/quotations', wrap(req => {
        const quotation = quotationsService.createQuotation(req.body);
        broadcast('quotations:created', quotation);
        return quotation;
    }));
    appInstance.put('/api/quotations/:id', wrap(req => {
        const quotation = quotationsService.updateQuotation(Number(req.params.id), req.body);
        broadcast('quotations:updated', quotation);
        return quotation;
    }));
    appInstance.delete('/api/quotations/:id', wrap(req => {
        quotationsService.deleteQuotation(Number(req.params.id));
        broadcast('quotations:deleted', { id: Number(req.params.id) });
        return { success: true };
    }));
    appInstance.post('/api/quotations/:id/convert', wrap(req => {
        quotationsService.convertQuotationToOrder(Number(req.params.id), req.body.orderId);
        const quotation = quotationsService.getQuotationById(Number(req.params.id));
        broadcast('quotations:updated', quotation);
        return quotation;
    }));
    appInstance.get('/api/quotations/:id/whatsapp', wrap(req => {
        const quotation = quotationsService.getQuotationById(Number(req.params.id));
        if (!quotation) throw new Error('Cotización no encontrada.');
        return { url: whatsappService.generateQuotationWhatsAppLink(quotation) };
    }));
    appInstance.get('/api/quotations/:id/ticket-pdf', async (req, res) => {
        try {
            const quotation = quotationsService.getQuotationById(Number(req.params.id));
            if (!quotation) return res.status(404).json({ error: 'Cotización no encontrada.' });
            const filePath = await quotationsService.generateQuotationTicket(quotation);
            res.download(filePath, `Cotizacion_${quotation.folio}.pdf`);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // ─── API: Inventory ───────────────────────────────────────────────────────
    appInstance.get('/api/inventory', wrap(req => inventoryService.listProducts(req.query)));
    appInstance.get('/api/inventory/code/:code', wrap(req => {
        const p = inventoryService.getProductByCode(req.params.code);
        if (!p) throw new Error('Producto no encontrado.');
        return p;
    }));
    appInstance.get('/api/inventory/:id', wrap(req => {
        const p = inventoryService.getProductById(Number(req.params.id));
        if (!p) throw new Error('Producto no encontrado.');
        return p;
    }));
    appInstance.post('/api/inventory', wrap(req => {
        const product = inventoryService.createProduct(req.body);
        broadcast('inventory:created', product);
        return product;
    }));
    appInstance.put('/api/inventory/:id', wrap(req => {
        const product = inventoryService.updateProduct(Number(req.params.id), req.body);
        broadcast('inventory:updated', product);
        return product;
    }));
    appInstance.delete('/api/inventory/:id', wrap(req => {
        inventoryService.deleteProduct(Number(req.params.id));
        broadcast('inventory:deleted', { id: Number(req.params.id) });
        return { deleted: true };
    }));
    appInstance.get('/api/inventory/:id/movements', wrap(req =>
        inventoryService.getProductMovements(Number(req.params.id))
    ));
    appInstance.post('/api/inventory/:id/adjust-stock', wrap(req => {
        const { quantity, type, concept } = req.body;
        const product = inventoryService.adjustStock(Number(req.params.id), quantity, type, concept);
        broadcast('inventory:updated', product);
        return product;
    }));

    // QR for inventory
    appInstance.get('/api/inventory/:id/qr', async (req, res) => {
        try {
            const product = inventoryService.getProductById(Number(req.params.id));
            if (!product) return res.status(404).json({ ok: false, message: 'Producto no encontrado.' });
            const dataUrl = await qrService.generateGenericQR(product.code);
            res.json({ ok: true, data: dataUrl });
        } catch (err) {
            res.status(400).json({ ok: false, message: err.message });
        }
    });

    // Generic QR generator
    appInstance.get('/api/qr/generic', async (req, res) => {
        try {
            const { text } = req.query;
            if (!text) return res.status(400).json({ ok: false, message: 'Texto requerido.' });
            const dataUrl = await qrService.generateGenericQR(text);
            res.json({ ok: true, data: dataUrl });
        } catch (err) {
            res.status(400).json({ ok: false, message: err.message });
        }
    });

    // Maintenance
    appInstance.get('/api/maintenance/counts', wrap(() => maintenanceService.getMaintenanceCounts()));

    // ─── API: Server Console ──────────────────────────────────────────────────
    appInstance.post('/api/server/command', wrap(async (req) => {
        const cmd = String(req.body.command || '').trim().toLowerCase();
        
        switch (cmd) {
            case 'status':
                const mem = process.memoryUsage();
                return {
                    response: `Uptime: ${Math.floor(process.uptime())}s | RSS: ${Math.round(mem.rss / 1024 / 1024)}MB | Heap: ${Math.round(mem.heapUsed / 1024 / 1024)}MB`
                };
            case 'clients':
                const clientCount = wss ? wss.clients.size : 0;
                return { response: `Clientes WebSockets conectados actualmente: ${clientCount}` };
            case 'ping':
                return { response: 'pong' };
            case 'backup':
                const res = await backupService.createBackup({ mode: 'manual' });
                return { response: `Backup completado con éxito: ${res.folder_name}` };
            case 'clear':
                return { action: 'clear' };
            case 'help':
                return { response: 'Comandos disponibles: status, clients, ping, backup, clear, mode <new_mode>, login, logout, exit, help' };
            case 'exit':
            case 'quit':
                setTimeout(() => {
                    const { app } = require('electron');
                    app.quit();
                }, 1000);
                return { response: 'Cerrando el servidor en 1 segundo...' };
            default:
                if (cmd.startsWith('mode ')) {
                    const parts = cmd.split(' ');
                    const newMode = parts[1];
                    const remoteUrl = parts[2]; // Opcional, para client-only

                    if (['full', 'server-only', 'client-only'].includes(newMode)) {
                        const configService = require('./config.service');
                        
                        if (newMode === 'client-only' && !remoteUrl) {
                            throw new Error(`Debes especificar la URL remota. Uso: mode client-only <url> (Ej: mode client-only http://192.168.1.100:3861)`);
                        }

                        const updates = { electron_mode: newMode };
                        if (newMode === 'client-only' && remoteUrl) {
                            updates.remote_server_url = remoteUrl.startsWith('http') ? remoteUrl : 'http://' + remoteUrl;
                        }

                        configService.saveAppConfig(updates);
                        
                        setTimeout(() => {
                            const { app } = require('electron');
                            app.relaunch();
                            app.quit();
                        }, 1000);
                        
                        if (newMode === 'client-only') {
                            return { response: `Modo cambiado a '${newMode}' con URL '${updates.remote_server_url}'. Reiniciando...` };
                        }
                        return { response: `Modo cambiado a '${newMode}'. Reiniciando servidor...` };
                    } else {
                        throw new Error(`Modo inválido. Usa: mode full, mode server-only, o mode client-only <url>`);
                    }
                }
                throw new Error(`Comando no reconocido: ${cmd}`);
        }
    }));

    // ─── API: Inventory Mobile Server (warehouse) ─────────────────────────────
    appInstance.get('/api/inventory-server/status', wrap(() => inventoryServerService.getInventoryServerStatus()));
    appInstance.post('/api/inventory-server/start', wrap(async () => {
        const result = await inventoryServerService.startInventoryServer();
        broadcast('inventoryServer:started', result);
        return result;
    }));
    appInstance.post('/api/inventory-server/stop', wrap(() => {
        inventoryServerService.stopInventoryServer();
        broadcast('inventoryServer:stopped', {});
        return { stopped: true };
    }));

    appInstance.get('/patron/:folio', (req, res) => {
        res.sendFile(path.join(clientDir, 'pattern.html'));
    });

    appInstance.get('/customer-display', (req, res) => {
        res.sendFile(path.join(clientDir, 'customer-display.html'));
    });

    // ─── Catch-all: SPA fallback ──────────────────────────────────────────────
    appInstance.get(/.*/, (req, res) => {
        if (req.path.startsWith('/api/')) {
            return res.status(404).json({ ok: false, message: 'Ruta no encontrada.' });
        }
        res.sendFile(path.join(clientDir, 'index.html'));
    });

    // ─── Start HTTP + WebSocket server ────────────────────────────────────────
    httpServer = http.createServer(appInstance);
    wss = new WebSocketServer({ server: httpServer });

    wss.on('connection', (ws) => {
        ws.on('error', () => {});
        ws.send(JSON.stringify({ event: 'connected', data: { message: 'FlashFix App Server' } }));
        
        // Handle incoming messages from clients
        ws.on('message', (message) => {
            try {
                const parsed = JSON.parse(message);
                if (parsed.event === 'console:join') {
                    // Send log history to the new console client
                    ws.send(JSON.stringify({ 
                        event: 'console:history', 
                        data: loggerService.getLogHistory() 
                    }));
                } else if (parsed.event === 'pos:display_join') {
                    const tid = String(parsed.data?.terminal_id || '').trim();
                    if (tid && posDisplays.has(tid)) {
                        ws.send(JSON.stringify({
                            event: 'pos:display_update',
                            data: posDisplays.get(tid)
                        }));
                    }
                }
            } catch (e) {}
        });
    });

    await new Promise((resolve, reject) => {
        const attemptListen = (portToUse) => {
            httpServer.listen(portToUse, '0.0.0.0', () => {
                const address = httpServer.address();
                serverPort = (address && address.port) || portToUse;
                serverBaseUrl = buildBaseUrl(serverPort);
                server = httpServer;
                resolve();
            });

            httpServer.on('error', (error) => {
                if (error.code === 'EADDRINUSE' && portToUse !== 0) {
                    attemptListen(0);
                    return;
                }
                reject(error);
            });
        };

        attemptListen(serverPort);
    });

    console.log(`[AppServer] Iniciado en ${serverBaseUrl}`);

    return {
        port: serverPort,
        baseUrl: serverBaseUrl,
        warning: getLocalIPv4() === '127.0.0.1' ? 'No se detectó red local Wi-Fi.' : null
    };
}

function stopAppServer() {
    if (sessionCleanupInterval) {
        clearInterval(sessionCleanupInterval);
        sessionCleanupInterval = null;
    }
    if (wss) {
        wss.close();
        wss = null;
    }
    if (server) {
        server.close();
        server = null;
        httpServer = null;
        appInstance = null;
        serverBaseUrl = null;
        console.log('[AppServer] Detenido.');
    }
}

function getAppServerStatus() {
    return {
        active: !!server,
        port: serverPort,
        baseUrl: serverBaseUrl,
        localIp: getLocalIPv4()
    };
}

module.exports = {
    startAppServer,
    stopAppServer,
    getAppServerStatus,
    broadcast,
    updatePosDisplay,
    getPosDisplaysList
};
