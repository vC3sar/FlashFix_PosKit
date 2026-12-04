const { ipcMain, shell, dialog } = require('electron');
const ordersService = require('./orders.service');
const filesService = require('./files.service');
const settingsService = require('./settings.service');
const pdfService = require('./pdf.service');
const qrService = require('./qr.service');
const whatsappService = require('./whatsapp.service');
const salesService = require('./sales.service');
const quotationsService = require('./quotations.service');
const maintenanceService = require('./maintenance.service');
const backupService = require('./backup.service');
const evidenceServerService = require('./evidence-server.service');
const evidenceSessionService = require('./evidence-session.service');
const evidencePhotoService = require('./evidence-photo.service');
const statsService = require('./stats.service');
const reportsService = require('./reports.service');
const inventoryService = require('./inventory.service');
const inventoryServerService = require('./inventory-server.service');
const appServerService = require('./app-server.service');
const cashShiftService = require('./cash-shift.service');
const customersService = require('./customers.service');
const configService = require('./config.service');
const { app, BrowserWindow } = require('electron');

/**
 * Inicializa todos los controladores de eventos IPC (Inter-Process Communication).
 * @param {Function} getMainWindow Función callback para obtener la referencia a la ventana principal activa de Electron.
 * @param {string} mode Modo de ejecución de la app
 */
function initIpcHandlers(getMainWindow, mode = 'full') {
    // Orders
    ipcMain.handle('orders:list', (event, filters) => {
        const result = ordersService.listOrders(filters);
        result.data = result.data.map(o => ({
            ...o,
            warranty_status: ordersService.calculateWarrantyStatus(o)
        }));
        return result;
    });

    ipcMain.handle('orders:get', (event, id) => {
        const order = ordersService.getOrderById(id);
        if (order) order.warranty_status = ordersService.calculateWarrantyStatus(order);
        return order;
    });

    ipcMain.handle('orders:getByFolio', (event, folio) => {
        const clean = String(folio || '').trim().toUpperCase();
        if (!clean) return null;
        const order = ordersService.getOrderByFolio(clean);
        if (order) order.warranty_status = ordersService.calculateWarrantyStatus(order);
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

    ipcMain.handle('sales:cancel', (event, id, reason, options) => {
        return salesService.cancelSale(id, reason, options);
    });

    ipcMain.handle('sales:createReturn', (event, saleId, payload) => {
        return salesService.createSaleReturn(saleId, payload);
    });

    ipcMain.handle('sales:generateTicket', async (event, sale, options) => {
        const filePath = await salesService.generateSaleTicket(sale, options);
        shell.openPath(filePath);
        return filePath;
    });

    ipcMain.handle('sales:printThermal', async (event, sale, options = {}) => {
        const appSettings = settingsService.getAppSettings();
        const format = options.format || (appSettings.ticket_format === 'thermal58' ? 'thermal58' : 'thermal80');
        const widthMm = format === 'thermal58' ? 58 : 80;

        const isVirtualPrinter = (p) => /microsoft print to pdf|microsoft xps|onenote|fax/i.test(`${p?.name || ''} ${p?.displayName || ''}`);
        const mainWin = getMainWindow();
        let printers = [];
        if (mainWin && !mainWin.isDestroyed()) {
            try {
                printers = await mainWin.webContents.getPrintersAsync();
            } catch (_) {
                printers = [];
            }
        }

        if (!Array.isArray(printers) || printers.length === 0) {
            return { printed: false, skipped: true, reason: 'No se detectó ninguna impresora conectada.' };
        }

        const requestedPrinter = String(options.deviceName || appSettings.ticket_printer || '').trim();
        let deviceName;
        if (requestedPrinter) {
            const matched = printers.find(p => p.name === requestedPrinter);
            if (!matched) {
                return { printed: false, skipped: true, reason: 'La impresora configurada no está conectada.' };
            }
            deviceName = matched.name;
        } else {
            const physical = printers.filter(p => !isVirtualPrinter(p));
            if (physical.length === 0) {
                return { printed: false, skipped: true, reason: 'No se detectó ninguna impresora térmica/física conectada.' };
            }
            deviceName = (physical.find(p => p.isDefault) || physical[0]).name;
        }

        const html = salesService.generateThermalTicketHtml(sale, widthMm);

        const printWin = new BrowserWindow({
            show: false,
            width: 340,
            height: 640,
            webPreferences: {
                nodeIntegration: false,
                contextIsolation: true
            }
        });

        try {
            await printWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
            const silent = options.silent !== undefined ? Boolean(options.silent) : Boolean(appSettings.ticket_silent_print);

            const result = await new Promise((resolve, reject) => {
                printWin.webContents.print(
                    {
                        silent,
                        printBackground: true,
                        deviceName: deviceName || undefined,
                        margins: { marginType: 'none' }
                    },
                    (success, failureReason) => {
                        if (success) {
                            resolve({ printed: true, skipped: false, deviceName });
                        } else if (failureReason === 'cancelled' || options.auto) {
                            resolve({ printed: false, skipped: true, reason: failureReason || 'Impresión cancelada.' });
                        } else {
                            reject(new Error(failureReason || 'Impresión cancelada o fallida.'));
                        }
                    }
                );
            });
            return result;
        } finally {
            if (!printWin.isDestroyed()) {
                printWin.close();
            }
        }
    });

    ipcMain.handle('printers:list', async () => {
        const mainWindow = getMainWindow();
        if (!mainWindow || mainWindow.isDestroyed()) return [];
        try {
            return await mainWindow.webContents.getPrintersAsync();
        } catch (_) {
            return [];
        }
    });

    // Cash Shifts (Turnos y Corte de Caja)
    ipcMain.handle('cashShift:getActive', () => cashShiftService.getActiveShift());
    ipcMain.handle('cashShift:list', (event, limit) => cashShiftService.listShifts(limit));
    ipcMain.handle('cashShift:open', (event, data) => cashShiftService.openShift(data));
    ipcMain.handle('cashShift:addMovement', (event, data) => cashShiftService.addMovement(data));
    ipcMain.handle('cashShift:getSummary', (event, shiftId) => cashShiftService.getShiftSummary(shiftId));
    ipcMain.handle('cashShift:close', (event, data) => cashShiftService.closeShift(data));
    ipcMain.handle('cashShift:generateCutPdf', async (event, shiftId) => {
        const filePath = await cashShiftService.generateShiftCutPdf(shiftId);
        shell.openPath(filePath);
        return filePath;
    });

    // Customers (Clientes frecuentes y Fiado)
    ipcMain.handle('customers:list', (event, filters) => customersService.listCustomers(filters));
    ipcMain.handle('customers:get', (event, id) => customersService.getCustomerById(id));
    ipcMain.handle('customers:create', (event, data) => customersService.createCustomer(data));
    ipcMain.handle('customers:update', (event, id, data) => customersService.updateCustomer(id, data));
    ipcMain.handle('customers:delete', (event, id) => customersService.deleteCustomer(id));
    ipcMain.handle('customers:addPayment', (event, customerId, payload) => customersService.addCustomerPayment(customerId, payload));

    // Customer Display broadcast
    ipcMain.handle('posDisplay:update', (event, payload) => {
        appServerService.updatePosDisplay(payload || {});
        return true;
    });

    ipcMain.handle('sales:openWhatsApp', (event, sale) => {
        const link = whatsappService.generateSaleWhatsAppLink(sale);
        if (link) {
            shell.openExternal(link);
            return true;
        }
        throw new Error('No hay número de teléfono válido.');
    });

    ipcMain.handle('sales:updateNote', (event, id, note) => {
        return salesService.updateSaleNote(id, note);
    });

    // Quotations
    ipcMain.handle('quotations:list', (event, filters) => {
        return quotationsService.listQuotations(filters);
    });

    ipcMain.handle('quotations:get', (event, id) => {
        return quotationsService.getQuotationById(id);
    });

    ipcMain.handle('quotations:create', (event, data) => {
        return quotationsService.createQuotation(data);
    });

    ipcMain.handle('quotations:update', (event, id, data) => {
        return quotationsService.updateQuotation(id, data);
    });

    ipcMain.handle('quotations:delete', (event, id) => {
        return quotationsService.deleteQuotation(id);
    });

    ipcMain.handle('quotations:convert', (event, id, orderId) => {
        return quotationsService.convertQuotationToOrder(id, orderId);
    });

    ipcMain.handle('quotations:openWhatsApp', (event, quotation) => {
        const link = whatsappService.generateQuotationWhatsAppLink(quotation);
        if (link) {
            shell.openExternal(link);
            return link;
        }
        throw new Error('No hay número de teléfono válido.');
    });

    ipcMain.handle('quotations:generateTicket', async (event, quotation) => {
        const filePath = await quotationsService.generateQuotationTicket(quotation);
        shell.openPath(filePath);
        return filePath;
    });

    ipcMain.handle('quotations:getWhatsAppLink', (event, quotation) => {
        return whatsappService.generateQuotationWhatsAppLink(quotation);
    });

    // Inventory
    ipcMain.handle('inventory:list', (event, filters) => {
        return inventoryService.listProducts(filters);
    });

    ipcMain.handle('inventory:get', (event, id) => {
        return inventoryService.getProductById(id);
    });

    ipcMain.handle('inventory:getByCode', (event, code) => {
        return inventoryService.getProductByCode(code);
    });

    ipcMain.handle('inventory:create', (event, data) => {
        return inventoryService.createProduct(data);
    });

    ipcMain.handle('inventory:update', (event, id, data) => {
        return inventoryService.updateProduct(id, data);
    });

    ipcMain.handle('inventory:delete', (event, id) => {
        return inventoryService.deleteProduct(id);
    });

    ipcMain.handle('inventory:getMovements', (event, productId) => {
        return inventoryService.getProductMovements(productId);
    });

    ipcMain.handle('inventory:adjustStock', (event, id, quantity, type, concept) => {
        return inventoryService.adjustStock(id, quantity, type, concept);
    });

    // Inventory Mobile Server
    ipcMain.handle('inventoryServer:start', (event) => {
        return inventoryServerService.startInventoryServer();
    });

    ipcMain.handle('inventoryServer:stop', (event) => {
        return inventoryServerService.stopInventoryServer();
    });

    ipcMain.handle('inventoryServer:getStatus', (event) => {
        return inventoryServerService.getInventoryServerStatus();
    });

    // App HTTP Server
    ipcMain.handle('appServer:start', async (event) => {
        return appServerService.startAppServer();
    });

    ipcMain.handle('appServer:stop', (event) => {
        appServerService.stopAppServer();
        return { stopped: true };
    });

    ipcMain.handle('appServer:getStatus', (event) => {
        return appServerService.getAppServerStatus();
    });

    // Reports
    ipcMain.handle('reports:generate', (event, params) => {
        return reportsService.getReportData(params);
    });

    ipcMain.handle('reports:exportPdf', async (event, reportData) => {
        const filePath = await reportsService.generateReportPdf(reportData);
        shell.openPath(filePath);
        return filePath;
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
        const mainWindow = getMainWindow();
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
        const mainWindow = getMainWindow();
        if (!mainWindow || mainWindow.isDestroyed()) {
            return null;
        }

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

    ipcMain.handle('qr:generateGeneric', async (event, text) => {
        return await qrService.generateGenericQR(text);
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

    // Portability (Import/Export)
    ipcMain.handle('data:export', async () => {
        const mainWindow = getMainWindow();
        if (!mainWindow || mainWindow.isDestroyed()) {
            return null;
        }

        const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
            title: 'Exportar todos los datos',
            defaultPath: `FlashFix_Backup_${new Date().toISOString().slice(0, 10)}.zip`,
            filters: [{ name: 'Respaldos ZIP', extensions: ['zip'] }]
        });

        if (canceled || !filePath) {
            return { canceled: true };
        }

        return await backupService.exportDataToZip(filePath);
    });

    ipcMain.handle('data:import', async () => {
        const mainWindow = getMainWindow();
        if (!mainWindow || mainWindow.isDestroyed()) {
            return null;
        }

        const confirmRes = await dialog.showMessageBox(mainWindow, {
            type: 'warning',
            title: 'Confirmar importación',
            message: '¿Estás seguro de que deseas importar datos?',
            detail: 'Esta acción reemplazará TODOS los datos actuales de la aplicación (base de datos, imágenes de evidencias y PDFs). Se creará un respaldo de seguridad de los datos actuales antes de proceder.',
            buttons: ['Cancelar', 'Sí, importar todo'],
            defaultId: 0,
            cancelId: 0
        });

        if (confirmRes.response !== 1) {
            return { canceled: true };
        }

        const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
            title: 'Seleccionar archivo de datos (.zip)',
            filters: [{ name: 'Respaldos ZIP', extensions: ['zip'] }],
            properties: ['openFile']
        });

        if (canceled || filePaths.length === 0) {
            return { canceled: true };
        }

        return await backupService.importDataFromZip(filePaths[0]);
    });

    // App Control & Config
    ipcMain.handle('app:relaunch', () => {
        app.relaunch();
        app.exit(0);
    });

    ipcMain.handle('app:setZoom', (event, factor) => {
        const mainWindow = getMainWindow();
        if (!mainWindow || mainWindow.isDestroyed()) return 1.0;
        const clamped = Math.max(0.5, Math.min(2.0, Number(factor) || 1.0));
        mainWindow.webContents.setZoomFactor(clamped);
        return mainWindow.webContents.getZoomFactor();
    });

    ipcMain.handle('app:getZoom', () => {
        const mainWindow = getMainWindow();
        if (!mainWindow || mainWindow.isDestroyed()) return 1.0;
        return mainWindow.webContents.getZoomFactor();
    });

    ipcMain.handle('app:setFullscreen', (event, fullscreen) => {
        const mainWindow = getMainWindow();
        if (!mainWindow || mainWindow.isDestroyed()) return false;
        mainWindow.setFullScreen(Boolean(fullscreen));
        return mainWindow.isFullScreen();
    });

    ipcMain.handle('app:isFullscreen', () => {
        const mainWindow = getMainWindow();
        if (!mainWindow || mainWindow.isDestroyed()) return false;
        return mainWindow.isFullScreen();
    });

    ipcMain.handle('app:toggleFullscreen', () => {
        const mainWindow = getMainWindow();
        if (!mainWindow || mainWindow.isDestroyed()) return false;
        const next = !mainWindow.isFullScreen();
        mainWindow.setFullScreen(next);
        return next;
    });

    ipcMain.handle('config:get', () => {
        return configService.getAppConfig();
    });

    ipcMain.handle('config:save', (event, newConfig) => {
        return configService.saveAppConfig(newConfig);
    });

    ipcMain.on('config:getSync', (event) => {
        event.returnValue = configService.getAppConfig();
    });

    // Auth
    ipcMain.handle('auth:login', (event, { username, password }) => {
        const config = configService.getAppConfig();
        const validUser = config.superadmin_user || 'admin';
        const validPass = config.superadmin_password || 'admin';
        if (username === validUser && password === validPass) {
            return { ok: true };
        }
        return { ok: false, message: 'Usuario o contraseña incorrectos.' };
    });

    ipcMain.handle('auth:changeCredentials', (event, { username, password }) => {
        if (!username || !password) {
            throw new Error('El usuario y la contraseña son obligatorios.');
        }
        return configService.saveAppConfig({
            superadmin_user: String(username).trim(),
            superadmin_password: String(password)
        });
    });

    ipcMain.handle('auth:getSuperadminUsername', () => {
        const config = configService.getAppConfig();
        return config.superadmin_user || 'admin';
    });
}

module.exports = {
    initIpcHandlers
};
