const fs = require('fs');
const path = require('path');
const { app } = require('electron');

function getConfigPath() {
    let basePath = process.cwd();
    if (app && typeof app.getAppPath === 'function') {
        basePath = app.isPackaged ? path.dirname(process.execPath) : app.getAppPath();
    }
    const dataPath = path.join(basePath, 'data');
    if (!fs.existsSync(dataPath)) {
        fs.mkdirSync(dataPath, { recursive: true });
    }
    return path.join(dataPath, 'config.json');
}

function getAppConfig() {
    const configPath = getConfigPath();
    const defaultConfig = {
        electron_mode: 'full', // 'full', 'server-only', 'client-only'
        remote_server_url: '',
        superadmin_user: 'admin',
        superadmin_password: 'admin'
    };

    if (!fs.existsSync(configPath)) {
        return defaultConfig;
    }

    try {
        const data = fs.readFileSync(configPath, 'utf8');
        const parsed = JSON.parse(data);
        return { ...defaultConfig, ...parsed };
    } catch (err) {
        console.error('Error reading config.json:', err);
        return defaultConfig;
    }
}

function saveAppConfig(newConfig) {
    const configPath = getConfigPath();
    const currentConfig = getAppConfig();
    const mergedConfig = { ...currentConfig, ...newConfig };

    try {
        fs.writeFileSync(configPath, JSON.stringify(mergedConfig, null, 2), 'utf8');
        return mergedConfig;
    } catch (err) {
        console.error('Error writing config.json:', err);
        return currentConfig;
    }
}

module.exports = {
    getAppConfig,
    saveAppConfig
};
