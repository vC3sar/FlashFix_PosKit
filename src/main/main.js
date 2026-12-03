const { app, BrowserWindow, ipcMain, shell, dialog, Menu } = require('electron');
const path = require('path');
const dbService = require('./database');
const ordersService = require('./orders.service');
const filesService = require('./files.service');
const settingsService = require('./settings.service');
const backupService = require('./backup.service');
const evidenceServerService = require('./evidence-server.service');
const appServerService = require('./app-server.service');
const configService = require('./config.service');
const trayService = require('./tray.service');
const { initIpcHandlers } = require('./ipc.handlers');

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

const createWindow = (mode = 'full', remoteServerUrl = '') => {
    let title = 'FlashFix Toolkit';
    if (mode === 'full') {
        const appSettings = settingsService.getAppSettings();
        title = appSettings.business_name;
    } else {
        title = 'FlashFix Client';
    }

    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: mode === 'client-only' ? path.join(__dirname, '../preload/preload.client.js') : path.join(__dirname, '../preload/preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
            webSecurity: false
        },
        title: title,
    });

    mainWindow.setAutoHideMenuBar(!isDevelopment);
    mainWindow.setMenuBarVisibility(isDevelopment);
    Menu.setApplicationMenu(isDevelopment ? buildDevelopmentMenu(mainWindow) : null);
    mainWindow.setTitle(title);

    mainWindow.webContents.on('before-input-event', (event, input) => {
        if (!isDevelopment) {
            return;
        }

        const isDevtoolsShortcut =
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

    mainWindow.on('close', (event) => {
        if (!app.isQuiting) {
            event.preventDefault();
            const choice = dialog.showMessageBoxSync(mainWindow, {
                type: 'question',
                buttons: ['Ocultar en la bandeja', 'Cerrar completamente', 'Cancelar'],
                defaultId: 0,
                cancelId: 2,
                title: 'Cerrar Aplicación',
                message: '¿Deseas ocultar la aplicación en la bandeja del sistema o cerrarla por completo?'
            });

            if (choice === 0) {
                mainWindow.hide();
                // Crear el tray si no existe aún (appServerStatus no es estrictamente necesario aquí)
                trayService.createTray(null, mainWindow);
            } else if (choice === 1) {
                app.isQuiting = true;
                app.quit();
            }
        }
    });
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

        const appConfig = configService.getAppConfig();
        const mode = appConfig.electron_mode || 'full';

        // En client-only, omitimos DB local, servidores y backups
        if (mode === 'client-only') {
            initIpcHandlers(() => mainWindow, mode);
            createWindow(mode, appConfig.remote_server_url);
            
            app.on('activate', () => {
                if (BrowserWindow.getAllWindows().length === 0) {
                    createWindow(mode, appConfig.remote_server_url);
                }
            });
            return;
        }

        // Inicializar la base de datos y archivos en el directorio del ejecutable o userdata
        let dataPath = path.join(app.getAppPath(), 'data'); // Portable if run locally
        
        if (app.isPackaged) {
             dataPath = path.join(path.dirname(process.execPath), 'data');
        }

        dbService.initDatabase(app.isPackaged ? path.dirname(process.execPath) : app.getAppPath());
        filesService.setFilesDataPath(dataPath);

        evidenceServerInfo = await evidenceServerService.startEvidenceServer();

        // Auto-iniciar servidor de inventario móvil si está configurado
        const appSettings = settingsService.getAppSettings();
        if (appSettings.inventory_server_autostart) {
            try {
                const inventoryServerService = require('./inventory-server.service');
                await inventoryServerService.startInventoryServer();
                console.log('Servidor de inventario móvil auto-iniciado con éxito.');
            } catch (err) {
                console.error('Error al auto-iniciar el servidor de inventario móvil:', err);
            }
        }

        // Auto-iniciar App HTTP Server si está configurado O si es server-only
        if (mode === 'server-only' || appSettings.app_server_autostart) {
            try {
                const serverStatus = await appServerService.startAppServer();
                console.log('App HTTP Server auto-iniciado con éxito.');
                if (mode === 'server-only') {
                    trayService.createTray(serverStatus);
                }
            } catch (err) {
                console.error('Error al auto-iniciar el App HTTP Server:', err);
            }
        }

        ordersService.purgeExpiredTrash();
        trashPurgeTimer = setInterval(() => {
            ordersService.purgeExpiredTrash();
        }, 24 * 60 * 60 * 1000);

        initIpcHandlers(() => mainWindow, mode);
        
        if (mode === 'full') {
            createWindow(mode);
        }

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
            if (mode !== 'server-only' && BrowserWindow.getAllWindows().length === 0) {
                createWindow(mode);
            }
        });
    })().catch(err => {
        console.error('No se pudo iniciar la app:', err);
        app.quit();
    });
});

app.on('window-all-closed', () => {
    const mode = configService.getAppConfig().electron_mode || 'full';
    if (mode === 'server-only') {
        return; // Mantener vivo en background
    }
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('before-quit', (event) => {
    const mode = configService.getAppConfig().electron_mode || 'full';
    
    // Si es client-only, cerramos de inmediato
    if (mode === 'client-only') {
        return;
    }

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

