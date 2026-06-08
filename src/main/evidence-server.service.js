const path = require('path');
const os = require('os');
const express = require('express');
const multer = require('multer');
const QRCode = require('qrcode');
const ordersService = require('./orders.service');
const filesService = require('./files.service');
const settingsService = require('./settings.service');
const evidenceSessionService = require('./evidence-session.service');
const evidencePhotoService = require('./evidence-photo.service');

let server;
let appInstance;
let serverPort = 3850;
let serverBaseUrl = null;

function getRendererDir() {
    return path.join(__dirname, '../renderer');
}

function getEvidencePagePath() {
    return path.join(getRendererDir(), 'evidence.html');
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

function buildCaptureUrl(folio, token, port = serverPort) {
    const appSettings = settingsService.getAppSettings();
    const themeMode = settingsService.normalizeThemeMode(appSettings.theme_mode);
    const url = new URL(`${buildBaseUrl(port)}/evidencia/${encodeURIComponent(folio)}`);
    url.searchParams.set('token', token);
    if (themeMode === 'light' || themeMode === 'dark') {
        url.searchParams.set('theme', themeMode);
    }
    return url.toString();
}

function buildPhotoUrl(folio, photoId, token, port = serverPort) {
    return `${buildBaseUrl(port)}/api/evidencia/${encodeURIComponent(folio)}/photo/${encodeURIComponent(photoId)}?token=${encodeURIComponent(token)}`;
}

async function renderQrDataUrl(url) {
    return QRCode.toDataURL(url, {
        errorCorrectionLevel: 'M',
        margin: 1,
        width: 320
    });
}

function getOrderOrThrow(folio) {
    const order = ordersService.getOrderByFolio(folio);
    if (!order) {
        const error = new Error('La orden no existe.');
        error.statusCode = 404;
        throw error;
    }
    return order;
}

function buildCaptureSnapshot(order, session, options = {}) {
    const currentSession = session || evidenceSessionService.getLatestSessionForOrder(order.id);
    const photos = evidencePhotoService.getOrderEvidencePhotos(order.id);
    const uploadedTypes = evidencePhotoService.getUploadedTypesForOrder(order.id);
    const requiredPhotos = evidencePhotoService.getRequiredPhotosWithStatus(order.device_type, uploadedTypes);
    const token = options.token || '';
    const photosForClient = photos.map(photo => ({
        ...photo,
        image_url: token ? buildPhotoUrl(order.folio, photo.id, token, serverPort) : null
    }));

    const payload = {
        order: {
            id: order.id,
            folio: order.folio,
            customer_name: order.customer_name || '',
            device_brand: order.device_brand || '',
            device_model: order.device_model || '',
            device_type: order.device_type || ''
        },
        session: currentSession,
        photos: photosForClient,
        required_photos: requiredPhotos,
        uploaded_types: uploadedTypes,
        server: {
            base_url: serverBaseUrl,
            port: serverPort,
            warning: options.warning || null
        }
    };

    if (currentSession && currentSession.status === 'activa' && options.includeQr !== false) {
        payload.capture_url = buildCaptureUrl(order.folio, options.token || '', serverPort);
    }

    return payload;
}

function getCaptureQrUrl(order, token) {
    return buildCaptureUrl(order.folio, token, serverPort);
}

async function createCaptureSession(order) {
    const created = evidenceSessionService.createSession(order.id);
    const captureUrl = getCaptureQrUrl(order, created.token);
    const qrDataUrl = await renderQrDataUrl(captureUrl);

    return {
        token: created.token,
        session: created.session,
        capture_url: captureUrl,
        qr_data_url: qrDataUrl,
        server: {
            base_url: serverBaseUrl,
            port: serverPort,
            warning: buildNetworkWarning()
        },
        order: {
            id: order.id,
            folio: order.folio,
            customer_name: order.customer_name || '',
            device_brand: order.device_brand || '',
            device_model: order.device_model || '',
            device_type: order.device_type || ''
        }
    };
}

function buildNetworkWarning() {
    const ip = getLocalIPv4();
    if (ip === '127.0.0.1' || ip === 'localhost') {
        return 'La app no detectó una IP local de red. Revisa WiFi, adaptador de red y firewall de Windows.';
    }
    return null;
}

function getSessionStatusForOrder(orderId) {
    const latest = evidenceSessionService.getLatestSessionForOrder(orderId);
    if (!latest) {
        return { status: 'cerrada', session: null };
    }

    const status = latest.status;
    return { status, session: latest };
}

async function startEvidenceServer(options = {}) {
    if (server) {
        return {
            port: serverPort,
            baseUrl: serverBaseUrl
        };
    }

    serverPort = options.port || serverPort;
    appInstance = express();
    appInstance.use(express.json());
    appInstance.use(express.urlencoded({ extended: true }));
    appInstance.use(express.static(getRendererDir()));

    const upload = multer({
        storage: multer.memoryStorage(),
        limits: {
            fileSize: evidencePhotoService.MAX_UPLOAD_BYTES
        }
    });

    appInstance.get('/evidencia/:folio', (req, res) => {
        res.sendFile(getEvidencePagePath());
    });

    appInstance.get('/api/evidencia/:folio/meta', (req, res) => {
        try {
            const order = getOrderOrThrow(req.params.folio);
            const token = req.query.token;
            const validation = evidenceSessionService.validateSessionToken(order.id, token);
            if (!validation.valid) {
                return res.status(410).json({ ok: false, message: validation.reason });
            }

            const snapshot = buildCaptureSnapshot(order, validation.session, { includeQr: false, token });
            return res.json({
                ok: true,
                ...snapshot,
                server: {
                    ...snapshot.server,
                    warning: buildNetworkWarning()
                }
            });
        } catch (error) {
            return res.status(error.statusCode || 500).json({ ok: false, message: error.message });
        }
    });

    appInstance.post('/api/evidencia/:folio/upload', upload.single('image'), (req, res) => {
        try {
            const order = getOrderOrThrow(req.params.folio);
            const token = req.body.token || req.query.token;
            const photoType = req.body.photo_type;

            const validation = evidenceSessionService.validateSessionToken(order.id, token);
            if (!validation.valid) {
                return res.status(410).json({ ok: false, message: validation.reason });
            }

            if (!req.file) {
                return res.status(400).json({ ok: false, message: 'Debes adjuntar una imagen.' });
            }

            const allowedTypes = evidencePhotoService.getAllowedPhotoTypes(order.device_type);
            if (!allowedTypes.includes(photoType)) {
                return res.status(400).json({ ok: false, message: 'El tipo de foto no es válido para este equipo.' });
            }

            const photo = evidencePhotoService.saveEvidencePhoto({
                order,
                session: validation.session,
                photoType,
                file: req.file
            });

            const snapshot = buildCaptureSnapshot(order, validation.session, { includeQr: false, token });

            return res.json({
                ok: true,
                photo: {
                    ...photo,
                    absolute_path: filesService.getEvidenceAbsolutePath(photo.file_path),
                    image_url: buildPhotoUrl(order.folio, photo.id, token, serverPort)
                },
                ...snapshot
            });
        } catch (error) {
            return res.status(error.statusCode || 500).json({ ok: false, message: error.message });
        }
    });

    appInstance.post('/api/evidencia/:folio/close', (req, res) => {
        try {
            const order = getOrderOrThrow(req.params.folio);
            const sessionId = req.body.session_id ? parseInt(req.body.session_id, 10) : null;
            const token = req.body.token || req.query.token || '';

            if (sessionId) {
                evidenceSessionService.closeSession(sessionId, order.id);
            } else {
                evidenceSessionService.closeLatestSession(order.id);
            }

            const snapshot = buildCaptureSnapshot(order, evidenceSessionService.getLatestSessionForOrder(order.id), { includeQr: false, token });
            return res.json({ ok: true, ...snapshot });
        } catch (error) {
            return res.status(error.statusCode || 500).json({ ok: false, message: error.message });
        }
    });

    appInstance.delete('/api/evidencia/:folio/photo/:photoId', (req, res) => {
        try {
            const order = getOrderOrThrow(req.params.folio);
            const token = req.query.token || req.body.token;
            const validation = evidenceSessionService.validateSessionToken(order.id, token);
            if (!validation.valid) {
                return res.status(410).json({ ok: false, message: validation.reason });
            }

            const photoId = parseInt(req.params.photoId, 10);
            if (!photoId) {
                return res.status(400).json({ ok: false, message: 'La foto solicitada no es válida.' });
            }

            const photo = evidencePhotoService.getEvidencePhotoById(photoId);
            if (!photo || photo.order_id !== order.id) {
                return res.status(404).json({ ok: false, message: 'La foto no existe.' });
            }

            evidencePhotoService.deleteEvidencePhoto(photoId);

            const snapshot = buildCaptureSnapshot(order, validation.session, { includeQr: false, token });
            return res.json({ ok: true, ...snapshot });
        } catch (error) {
            return res.status(error.statusCode || 500).json({ ok: false, message: error.message });
        }
    });

    appInstance.get('/api/evidencia/:folio/photo/:photoId', (req, res) => {
        try {
            const order = getOrderOrThrow(req.params.folio);
            const token = req.query.token;
            const validation = evidenceSessionService.validateSessionToken(order.id, token);
            if (!validation.valid) {
                return res.status(410).json({ ok: false, message: validation.reason });
            }

            const photoId = parseInt(req.params.photoId, 10);
            if (!photoId) {
                return res.status(400).json({ ok: false, message: 'La foto solicitada no es válida.' });
            }

            const photo = evidencePhotoService.getEvidencePhotoById(photoId);
            if (!photo || photo.order_id !== order.id) {
                return res.status(404).json({ ok: false, message: 'La foto no existe.' });
            }

            return res.sendFile(photo.absolute_path);
        } catch (error) {
            return res.status(error.statusCode || 500).json({ ok: false, message: error.message });
        }
    });

    appInstance.get('/api/evidencia/:folio/photos', (req, res) => {
        try {
            const order = getOrderOrThrow(req.params.folio);
            const sessionId = req.query.session_id ? parseInt(req.query.session_id, 10) : null;
            const photos = sessionId
                ? evidencePhotoService.getSessionEvidencePhotos(order.id, sessionId)
                : evidencePhotoService.getOrderEvidencePhotos(order.id);

            return res.json({ ok: true, photos });
        } catch (error) {
            return res.status(error.statusCode || 500).json({ ok: false, message: error.message });
        }
    });

    await new Promise((resolve, reject) => {
        const attemptListen = (portToUse) => {
            const listener = appInstance.listen(portToUse, '0.0.0.0', () => {
                setImmediate(() => {
                    server = listener;
                    const address = listener.address();
                    if (!address || typeof address === 'string' || !address.port) {
                        if (portToUse && portToUse !== 0) {
                            serverPort = portToUse;
                            serverBaseUrl = buildBaseUrl(serverPort);
                            resolve();
                            return;
                        }

                        reject(new Error('No se pudo obtener el puerto del servidor de evidencia.'));
                        return;
                    }

                    serverPort = address.port;
                    serverBaseUrl = buildBaseUrl(serverPort);
                    resolve();
                });
            });

            listener.on('error', (error) => {
                if (error.code === 'EADDRINUSE' && portToUse !== 0) {
                    attemptListen(0);
                    return;
                }
                reject(error);
            });
        };

        attemptListen(serverPort);
    });

    return {
        port: serverPort,
        baseUrl: serverBaseUrl,
        warning: buildNetworkWarning()
    };
}

function stopEvidenceServer() {
    if (!server) {
        return;
    }

    server.close();
    server = null;
    appInstance = null;
    serverBaseUrl = null;
}

async function startCaptureForOrder(orderId) {
    const order = ordersService.getOrderById(orderId);
    if (!order) {
        throw new Error('La orden no existe.');
    }

    return createCaptureSession(order);
}

function getCaptureSnapshotForOrder(orderId) {
    const order = ordersService.getOrderById(orderId);
    if (!order) {
        throw new Error('La orden no existe.');
    }

    const latest = evidenceSessionService.getLatestSessionForOrder(order.id);
    const currentSession = latest && latest.status === 'activa'
        ? latest
        : latest;
    const photos = evidencePhotoService.getOrderEvidencePhotos(order.id);
    const uploadedTypes = evidencePhotoService.getUploadedTypesForOrder(order.id);
    const requiredPhotos = evidencePhotoService.getRequiredPhotosWithStatus(order.device_type, uploadedTypes);

    return {
        order: {
            id: order.id,
            folio: order.folio,
            customer_name: order.customer_name || '',
            device_brand: order.device_brand || '',
            device_model: order.device_model || '',
            device_type: order.device_type || ''
        },
        session: currentSession,
        photos,
        required_photos: requiredPhotos,
        uploaded_types: uploadedTypes,
        server: {
            base_url: serverBaseUrl,
            port: serverPort,
            warning: buildNetworkWarning()
        },
        capture_url: null
    };
}

async function getCaptureInfoForOrder(orderId) {
    const order = ordersService.getOrderById(orderId);
    if (!order) {
        throw new Error('La orden no existe.');
    }

    const latestSession = evidenceSessionService.getLatestSessionForOrder(order.id);
    const snapshot = getCaptureSnapshotForOrder(orderId);

    if (latestSession && latestSession.status === 'activa') {
        const activeSession = evidenceSessionService.getActiveSessionForOrder(order.id);
        if (activeSession) {
            snapshot.session = activeSession;
            snapshot.capture_url = null;
        }
    }

    return snapshot;
}

async function openCaptureSession(orderId) {
    return startCaptureForOrder(orderId);
}

module.exports = {
    startEvidenceServer,
    stopEvidenceServer,
    startCaptureForOrder,
    openCaptureSession,
    getCaptureInfoForOrder,
    getCaptureSnapshotForOrder,
    getSessionStatusForOrder,
    buildCaptureUrl,
    getLocalIPv4,
    buildNetworkWarning,
    renderQrDataUrl
};
