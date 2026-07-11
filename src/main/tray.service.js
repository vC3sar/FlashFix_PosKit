const { Tray, Menu, app, shell } = require('electron');
const path = require('path');

let tray = null;

function createTray(appServerStatus) {
    if (tray) return;

    // Use a default icon or generate a native image
    // For simplicity, we try to use a generic icon or the app's default if packaged
    // If not, we can create an empty image, though some OSes might show it as blank space.
    // In Windows, a basic tray icon is needed. Let's just create an empty image if nothing else.
    const { nativeImage } = require('electron');
    // Let's create a 16x16 transparent image, and the system might fallback to the exe icon or just show a blank space.
    // Alternatively, we can use a built-in icon if available, but nativeImage.createEmpty() works.
    const icon = nativeImage.createEmpty();
    
    tray = new Tray(icon);
    tray.setToolTip('FlashFix Server (Modo Headless)');

    const baseUrl = appServerStatus ? appServerStatus.baseUrl : 'http://localhost:3861';

    const contextMenu = Menu.buildFromTemplate([
        { label: 'FlashFix Server', enabled: false },
        { label: `Estado: Activo`, enabled: false },
        { label: `URL: ${baseUrl}`, enabled: false },
        { type: 'separator' },
        {
            label: 'Abrir en navegador',
            click: () => {
                shell.openExternal(baseUrl);
            }
        },
        { type: 'separator' },
        {
            label: 'Salir',
            click: () => {
                app.quit();
            }
        }
    ]);

    tray.setContextMenu(contextMenu);
}

function destroyTray() {
    if (tray) {
        tray.destroy();
        tray = null;
    }
}

module.exports = {
    createTray,
    destroyTray
};
