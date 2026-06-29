const { app, BrowserWindow, ipcMain, shell, dialog, Menu } = require('electron');
const path = require('path');
const dbService = require('./database');
const ordersService = require('./orders.service');
const filesService = require('./files.service');
const settingsService = require('./settings.service');
const pdfService = require('./pdf.service');
const qrService = require('./qr.service');
const whatsappService = require('./whatsapp.service');
const salesService = require('./sales.service');
const maintenanceService = require('./maintenance.service');
const backupService = require('./backup.service');
const evidenceServerService = require('./evidence-server.service');
const evidenceSessionService = require('./evidence-session.service');
const evidencePhotoService = require('./evidence-photo.service');
const statsService = require('./stats.service');

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
// The package is optional in development, so fall through when it is not installed.
let shouldQuitForSquirrel = false;
try {
    shouldQuitForSquirrel = require('electron-squirrel-startup');
} catch (err) {
    if (err.code !== 'MODULE_NOT_FOUND') {
        throw err;
    }
}

if (shouldQuitForSquirrel) {
    app.quit();
}

let mainWindow;
let evidenceServerInfo = null;
let trashPurgeTimer = null;
let shutdownBackupInProgress = false;
const isDevelopment = !app.isPackaged;

const notifyBackupStatus = (message, variant = 'info') => {
    if (!mainWindow || mainWindow.isDestroyed()) {
        return;
    }

    mainWindow.webContents.send('backup:status', { message, variant });
};

const toggleDevTools = (window) => {
    if (!window || window.isDestroyed()) {
        return;
    }

    if (window.webContents.isDevToolsOpened()) {
        window.webContents.closeDevTools();
    } else {
        window.webContents.openDevTools({ mode: 'right' });
    }
};

const buildContextMenuForSelection = (params) => {
    const template = [];
    const editFlags = params?.editFlags || {};
    const selectionText = String(params?.selectionText || '').trim();

    if (params?.isEditable) {
        if (editFlags.canUndo) {
            template.push({ role: 'undo' });
        }

        if (editFlags.canRedo) {
            template.push({ role: 'redo' });
        }

        if (template.length) {
            template.push({ type: 'separator' });
        }

        template.push({ role: 'cut' });
        template.push({ role: 'copy' });
        template.push({ role: 'paste' });
        template.push({ role: 'delete' });
        template.push({ type: 'separator' });
        template.push({ role: 'selectAll' });
        return Menu.buildFromTemplate(template);
    }

    if (selectionText) {
        template.push({ role: 'copy' });
        template.push({ type: 'separator' });
        template.push({ role: 'selectAll' });
        return Menu.buildFromTemplate(template);
    }

    return null;
};

const buildDevelopmentMenu = (window) => {
    return Menu.buildFromTemplate([
        ...(process.platform === 'darwin' ? [{
            label: app.name,
            submenu: [
                { role: 'about' },
                { type: 'separator' },
                { role: 'services' },
                { type: 'separator' },
                { role: 'hide' },
                { role: 'hideOthers' },
                { role: 'unhide' },
                { type: 'separator' },
                { role: 'quit' }
            ]
        }] : []),
        {
            label: 'Desarrollo',
            submenu: [
                {
                    label: 'Recargar',
                    accelerator: 'CmdOrCtrl+R',
                    click: () => window.webContents.reload()
                },
                {
                    label: 'Forzar recarga',
                    accelerator: 'CmdOrCtrl+Shift+R',
                    click: () => window.webContents.reloadIgnoringCache()
                },
                { type: 'separator' },
                {
                    label: 'Alternar DevTools',
                    click: () => toggleDevTools(window)
                },
                { type: 'separator' },
                {
                    label: 'Zoom normal',
                    role: 'resetZoom'
                },
                {
                    label: 'Aumentar zoom',
                    role: 'zoomIn'
                },
                {
                    label: 'Disminuir zoom',
                    role: 'zoomOut'
                },
                { type: 'separator' },
                {
                    label: 'Pantalla completa',
                    role: 'togglefullscreen'
                }
            ]
        }
    ]);
};

const createWindow = () => {
    const appSettings = settingsService.getAppSettings();
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, '../preload/preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
            webSecurity: false // Permitir cargar imágenes locales desde el file system con absolute paths
        },
        title: appSettings.business_name,
    });

    mainWindow.setAutoHideMenuBar(!isDevelopment);
    mainWindow.setMenuBarVisibility(isDevelopment);
    Menu.setApplicationMenu(isDevelopment ? buildDevelopmentMenu(mainWindow) : null);
    mainWindow.setTitle(appSettings.business_name);

    mainWindow.webContents.on('before-input-event', (event, input) => {
        if (!isDevelopment) {
            return;
        }

        const isDevtoolsShortcut =
            input.key === 'F12' ||
            (input.control && input.shift && input.key.toLowerCase() === 'i');

        if (isDevtoolsShortcut) {
            event.preventDefault();
            toggleDevTools(mainWindow);
        }
    });

    mainWindow.webContents.on('context-menu', (event, params) => {
        const menu = buildContextMenuForSelection(params);
        if (!menu) {
            return;
        }

        event.preventDefault();
        menu.popup({ window: mainWindow });
    });

    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
};

const cleanupRuntime = () => {
    if (trashPurgeTimer) {
        clearInterval(trashPurgeTimer);
        trashPurgeTimer = null;
    }

    evidenceServerService.stopEvidenceServer();

    try {
        dbService.closeDatabase();
    } catch (error) {
        console.error('No se pudo cerrar la base de datos durante el apagado:', error);
    }
};

app.whenReady().then(() => {
    (async () => {
        process.env.REPAIRCELL_DEV = isDevelopment ? '1' : '0';

        // Inicializar la base de datos y archivos en el directorio del ejecutable o userdata
        let dataPath = path.join(app.getAppPath(), 'data'); // Portable if run locally
        
        if (app.isPackaged) {
             // Si prefieres que sea 100% portable estando empaquetado, 
             // usar path.dirname(process.execPath). 
             // Aquí usaremos una carpeta local si podemos, de lo contrario appData
             dataPath = path.join(path.dirname(process.execPath), 'data');
        }

        dbService.initDatabase(app.isPackaged ? path.dirname(process.execPath) : app.getAppPath());
        filesService.setFilesDataPath(dataPath);

        evidenceServerInfo = await evidenceServerService.startEvidenceServer();
        ordersService.purgeExpiredTrash();
        trashPurgeTimer = setInterval(() => {
            ordersService.purgeExpiredTrash();
        }, 24 * 60 * 60 * 1000);

        createWindow();

        setTimeout(() => {
            backupService.maybeRunStartupBackup()
                .then((result) => {
                    if (!result || result?.skipped) {
                        return;
                    }

                    notifyBackupStatus('Backup automático de inicio completado.', 'success');
                })
                .catch(err => {
                    console.error('No se pudo ejecutar el backup automático de inicio:', err);
                    notifyBackupStatus('No se pudo ejecutar el backup automático de inicio: ' + err.message, 'error');
                });
        }, 0);

        app.on('activate', () => {
            if (BrowserWindow.getAllWindows().length === 0) {
                createWindow();
            }
        });
    })().catch(err => {
        console.error('No se pudo iniciar la app:', err);
        app.quit();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('before-quit', (event) => {
    const backupSettings = backupService.getBackupSettings();

    if (!backupSettings.auto_enabled) {
        cleanupRuntime();
        return;
    }

    if (shutdownBackupInProgress) {
        event.preventDefault();
        return;
    }

    event.preventDefault();
    shutdownBackupInProgress = true;

    (async () => {
        try {
            const result = await backupService.runAutomaticBackup('shutdown');
            if (result) {
                notifyBackupStatus('Backup automático de cierre completado.', 'success');
            }
        } catch (err) {
            console.error('No se pudo ejecutar el backup automático de cierre:', err);
            notifyBackupStatus('No se pudo ejecutar el backup automático de cierre: ' + err.message, 'error');
        } finally {
            cleanupRuntime();
            app.exit(0);
        }
    })();
});

// IPC Handlers

// Orders
ipcMain.handle('orders:list', (event, filters) => {
    const orders = ordersService.listOrders(filters);
    return orders.map(o => ({
        ...o,
        warranty_status: ordersService.calculateWarrantyStatus(o)
    }));
});

ipcMain.handle('orders:get', (event, id) => {
    const order = ordersService.getOrderById(id);
    if(order) order.warranty_status = ordersService.calculateWarrantyStatus(order);
    return order;
});

ipcMain.handle('orders:create', (event, data) => {
    return ordersService.createOrder(data);
});

ipcMain.handle('orders:update', (event, id, data) => {
    return ordersService.updateOrder(id, data);
});

ipcMain.handle('orders:listPayments', (event, id) => {
    return ordersService.listPaymentsForOrder(id);
});

ipcMain.handle('orders:addPayment', (event, id, data) => {
    return ordersService.addPayment(id, data);
});

ipcMain.handle('orders:updatePayment', (event, id, paymentId, data) => {
    return ordersService.updatePayment(id, paymentId, data);
});

ipcMain.handle('orders:payOff', (event, id) => {
    return ordersService.payOffOrder(id);
});

ipcMain.handle('orders:deliver', (event, id) => {
    return ordersService.deliverOrder(id);
});

ipcMain.handle('orders:refreshWarranty', (event, id) => {
    return ordersService.refreshWarrantyForOrder(id);
});

ipcMain.handle('orders:archive', (event, id) => {
    return ordersService.archiveOrder(id);
});

ipcMain.handle('orders:trash', (event, id) => {
    return ordersService.trashOrder(id);
});

ipcMain.handle('orders:restore', (event, id) => {
    return ordersService.restoreOrder(id);
});

// Sales
ipcMain.handle('sales:list', (event, filters) => {
    return salesService.listSales(filters);
});

ipcMain.handle('sales:get', (event, id) => {
    return salesService.getSaleById(id);
});

ipcMain.handle('sales:create', (event, data) => {
    return salesService.createSale(data);
});

ipcMain.handle('sales:cancel', (event, id, reason) => {
    return salesService.cancelSale(id, reason);
});

ipcMain.handle('sales:generateTicket', async (event, sale) => {
    const filePath = await salesService.generateSaleTicket(sale);
    shell.openPath(filePath);
    return filePath;
});

ipcMain.handle('sales:openWhatsApp', (event, sale) => {
    const link = whatsappService.generateSaleWhatsAppLink(sale);
    if (link) {
        shell.openExternal(link);
        return true;
    }
    throw new Error('No hay número de teléfono válido.');
});

// Maintenance
ipcMain.handle('maintenance:getCounts', () => {
    return maintenanceService.getMaintenanceCounts();
});

ipcMain.handle('maintenance:clearOrdersAndSales', () => {
    return maintenanceService.clearOrdersAndSalesData();
});

ipcMain.handle('settings:getAppSettings', () => {
    return settingsService.getAppSettings();
});

ipcMain.handle('settings:update', (event, updates) => {
    return settingsService.updateAppSettings(updates);
});

// Backups
ipcMain.handle('backup:getSettings', () => {
    return backupService.getBackupSettings();
});

ipcMain.handle('backup:updateSettings', (event, updates) => {
    return backupService.updateBackupSettings(updates);
});

ipcMain.handle('backup:create', async () => {
    try {
        return await backupService.createBackup({ mode: 'manual' });
    } catch (error) {
        console.error('No se pudo crear el backup manual:', error);
        throw error;
    }
});

ipcMain.handle('backup:list', async () => {
    return backupService.listBackups();
});

ipcMain.handle('backup:restore', async (event, backupId) => {
    try {
        return await backupService.restoreBackup(backupId);
    } catch (error) {
        console.error('No se pudo restaurar el backup:', error);
        throw error;
    }
});

ipcMain.handle('backup:delete', async (event, backupId) => {
    try {
        return await backupService.deleteBackup(backupId);
    } catch (error) {
        console.error('No se pudo eliminar el backup:', error);
        throw error;
    }
});

ipcMain.handle('backup:prune', async (event, maxBackups) => {
    return backupService.pruneOldBackups(maxBackups);
});

ipcMain.handle('backup:chooseDestination', async () => {
    if (!mainWindow || mainWindow.isDestroyed()) {
        return null;
    }

    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
        title: 'Elegir carpeta de backups',
        properties: ['openDirectory', 'createDirectory', 'dontAddToRecent']
    });

    if (canceled || !filePaths || filePaths.length === 0) {
        return null;
    }

    return filePaths[0];
});

// Stats
ipcMain.handle('stats:getDashboardStats', () => {
    return statsService.getDashboardStats();
});

// Evidence capture
ipcMain.handle('evidence:startCapture', async (event, orderId) => {
    return evidenceServerService.startCaptureForOrder(orderId);
});

ipcMain.handle('evidence:getInfo', async (event, orderId) => {
    const snapshot = evidenceServerService.getCaptureSnapshotForOrder(orderId);
    return {
        ...snapshot,
        all_photos: evidencePhotoService.getOrderEvidencePhotos(orderId)
    };
});

ipcMain.handle('evidence:closeCapture', async (event, orderId) => {
    return evidenceSessionService.closeLatestSession(orderId);
});

ipcMain.handle('evidence:deletePhoto', async (event, photoId) => {
    return evidencePhotoService.deleteEvidencePhoto(photoId);
});

ipcMain.handle('evidence:openFolder', async (event, orderId) => {
    const order = ordersService.getOrderById(orderId);
    if (!order) throw new Error('Order not found');
    const dir = filesService.getEvidenceDir(order.folio);
    return shell.openPath(dir);
});

// Files & Evidence
ipcMain.handle('files:uploadEvidence', async (event, orderId, folio, type) => {
    // Abrir diálogo de selección
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
        title: 'Seleccionar imagen',
        filters: [{ name: 'Imágenes', extensions: ['jpg', 'png', 'jpeg', 'webp'] }],
        properties: ['openFile']
    });

    if (canceled || filePaths.length === 0) {
        return null;
    }

    try {
        return filesService.saveEvidencePhoto(orderId, folio, filePaths[0], type);
    } catch (err) {
        throw err;
    }
});

ipcMain.handle('files:getEvidence', (event, orderId) => {
    return filesService.getEvidencePhotos(orderId);
});

ipcMain.handle('files:deleteEvidence', (event, photoId) => {
    return filesService.deleteEvidencePhoto(photoId);
});

// PDF
ipcMain.handle('pdf:generate', async (event, order) => {
    try {
        const filePath = await pdfService.generatePdf(order);
        shell.openPath(filePath); // Abre el PDF con el visor por defecto
        return filePath;
    } catch (err) {
        console.error(err);
        throw err;
    }
});

// QR
ipcMain.handle('qr:generate', async (event, folio) => {
    return await qrService.generateOrderQR(folio);
});

// WhatsApp
ipcMain.handle('whatsapp:open', (event, order, type) => {
    const link = whatsappService.generateWhatsAppLink(order, type);
    if (link) {
        shell.openExternal(link);
    } else {
        throw new Error('No hay número de teléfono válido.');
    }
});
