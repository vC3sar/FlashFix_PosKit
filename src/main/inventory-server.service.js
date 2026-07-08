const path = require('path');
const os = require('os');
const express = require('express');
const inventoryService = require('./inventory.service');

let server = null;
let appInstance = null;
let serverPort = 3860;
let serverBaseUrl = null;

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

async function startInventoryServer(options = {}) {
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

    // Serves the warehouse.html page
    appInstance.get('/', (req, res) => {
        res.sendFile(path.join(__dirname, '../renderer/warehouse.html'));
    });

    // Serves the warehouse.html page for direct SKU scanning routes
    appInstance.get('/sku/:code', (req, res) => {
        res.sendFile(path.join(__dirname, '../renderer/warehouse.html'));
    });

    // API to search/list inventory products
    appInstance.get('/api/products', (req, res) => {
        try {
            const search = req.query.search || '';
            const products = inventoryService.listProducts({ search });
            res.json({ ok: true, products });
        } catch (err) {
            res.status(500).json({ ok: false, message: err.message });
        }
    });

    // API to fetch a single product details by its SKU/Code
    appInstance.get('/api/products/code/:code', (req, res) => {
        try {
            const product = inventoryService.getProductByCode(req.params.code);
            if (!product) {
                return res.status(404).json({ ok: false, message: 'Producto no encontrado.' });
            }
            res.json({ ok: true, product });
        } catch (err) {
            res.status(500).json({ ok: false, message: err.message });
        }
    });

    await new Promise((resolve, reject) => {
        const attemptListen = (portToUse) => {
            const listener = appInstance.listen(portToUse, '0.0.0.0', () => {
                setImmediate(() => {
                    server = listener;
                    const address = listener.address();
                    if (!address || typeof address === 'string' || !address.port) {
                        serverPort = portToUse;
                        serverBaseUrl = buildBaseUrl(serverPort);
                        resolve();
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
        warning: getLocalIPv4() === '127.0.0.1' ? 'No se detectó red local Wi-Fi.' : null
    };
}

function stopInventoryServer() {
    if (!server) return;
    server.close();
    server = null;
    appInstance = null;
    serverBaseUrl = null;
}

function getInventoryServerStatus() {
    return {
        active: !!server,
        port: serverPort,
        baseUrl: serverBaseUrl,
        localIp: getLocalIPv4()
    };
}

module.exports = {
    startInventoryServer,
    stopInventoryServer,
    getInventoryServerStatus
};
