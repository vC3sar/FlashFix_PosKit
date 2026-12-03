const { Tray, Menu, app, shell } = require('electron');
const path = require('path');

let tray = null;

function createTray(appServerStatus, mainWindow = null) {
    if (tray) return;

    // Use a default icon or generate a native image
    const { nativeImage } = require('electron');
    // Let's create a 16x16 transparent image, and the system might fallback to the exe icon or just show a blank space.
    const icon = nativeImage.createEmpty();
    
    tray = new Tray(icon);
    tray.setToolTip('FlashFix Toolkit');

    const baseUrl = appServerStatus ? appServerStatus.baseUrl : 'http://localhost:3861';

    const menuTemplate = [
        { label: 'FlashFix Toolkit', enabled: false }
    ];

    if (appServerStatus) {
        menuTemplate.push({ label: `Estado: Activo`, enabled: false });
        menuTemplate.push({ label: `URL: ${baseUrl}`, enabled: false });
        menuTemplate.push({ type: 'separator' });
        menuTemplate.push({
            label: 'Abrir servidor en navegador',
            click: () => {
                shell.openExternal(baseUrl);
            }
        });
    }

    if (mainWindow) {
        menuTemplate.push({ type: 'separator' });
        menuTemplate.push({
            label: 'Mostrar Aplicación',
            click: () => {
                mainWindow.show();
            }
        });
    }

    menuTemplate.push({ type: 'separator' });
    menuTemplate.push({
        label: 'Cerrar por completo',
        click: () => {
            app.isQuiting = true;
            app.quit();
        }
    });

    const contextMenu = Menu.buildFromTemplate(menuTemplate);
    tray.setContextMenu(contextMenu);

    // Si hacen doble click en el icono del tray, restaurar la app (solo en Windows/Linux)
    tray.on('double-click', () => {
        if (mainWindow) {
            mainWindow.show();
        }
    });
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
