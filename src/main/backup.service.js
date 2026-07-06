const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const dayjs = require('dayjs');
const { getDb, closeDatabase, initDatabase } = require('./database');
const filesService = require('./files.service');
const settingsService = require('./settings.service');
const AdmZip = require('adm-zip');

const BACKUP_ROOT_DIR_NAME = 'backups';
const BACKUP_MANIFEST_FILE = 'backup-manifest.json';
const DEFAULT_AUTO_BACKUP_INTERVAL_HOURS = 24;
const DEFAULT_MAX_BACKUPS = 10;

let backupQueue = Promise.resolve();

function ensureDir(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    return dir;
}

function normalizePath(value) {
    return path.resolve(String(value || '').trim());
}

function isPathInside(parentDir, childDir) {
    const relative = path.relative(parentDir, childDir);
    return !!relative && !relative.startsWith('..') && !path.isAbsolute(relative);
}

function getDataPath() {
    const dataPath = filesService.getDataPath();
    if (!dataPath) {
        throw new Error('La ruta de datos aún no ha sido inicializada.');
    }
    return dataPath;
}

function getUserDataRoot() {
    return path.dirname(getDataPath());
}

function getDefaultBackupRoot() {
    return path.join(getUserDataRoot(), BACKUP_ROOT_DIR_NAME);
}

function getEffectiveBackupRoot(settings = getBackupSettings()) {
    const configured = String(settings.destination || '').trim();
    const root = configured || getDefaultBackupRoot();
    const resolved = normalizePath(root);
    const dataPath = path.resolve(getDataPath());

    if (resolved === dataPath || isPathInside(dataPath, resolved)) {
        throw new Error('La carpeta de backups no puede estar dentro de la carpeta de datos.');
    }

    ensureDir(resolved);
    return resolved;
}

function normalizeMaxBackups(value) {
    const parsed = Number.parseInt(String(value ?? '').trim(), 10);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        return DEFAULT_MAX_BACKUPS;
    }

    return parsed;
}

function formatBackupFolderTimestamp(date = new Date()) {
    return dayjs(date).format('YYYY-MM-DD_HH-mm-ss');
}

function formatHumanDate(value) {
    if (!value) {
        return '';
    }

    const parsed = dayjs(value);
    if (!parsed.isValid()) {
        return '';
    }

    return parsed.format('DD/MM/YYYY HH:mm:ss');
}

function formatBytes(bytes = 0) {
    const value = Number(bytes) || 0;
    if (value < 1024) {
        return `${value} B`;
    }
    if (value < 1024 * 1024) {
        return `${(value / 1024).toFixed(1)} KB`;
    }
    if (value < 1024 * 1024 * 1024) {
        return `${(value / (1024 * 1024)).toFixed(1)} MB`;
    }
    return `${(value / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

async function getDirectorySize(dir) {
    let total = 0;

    if (!fs.existsSync(dir)) {
        return 0;
    }

    const entries = await fsp.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
        const entryPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            total += await getDirectorySize(entryPath);
            continue;
        }

        if (entry.isFile()) {
            const stat = await fsp.stat(entryPath);
            total += stat.size;
        }
    }

    return total;
}

async function copyEntry(sourcePath, destinationPath) {
    await fsp.cp(sourcePath, destinationPath, {
        recursive: true,
        force: true,
        preserveTimestamps: true
    });
}

async function copyFolderContents(sourceDataPath, destinationPath, options = {}) {
    const {
        skipDbFolder = false,
        skipManifestFile = false
    } = options;

    const entries = await fsp.readdir(sourceDataPath, { withFileTypes: true });

    for (const entry of entries) {
        if (entry.name === BACKUP_ROOT_DIR_NAME) {
            continue;
        }

        if (skipManifestFile && entry.name === BACKUP_MANIFEST_FILE) {
            continue;
        }

        if (skipDbFolder && entry.name === 'db') {
            continue;
        }

        const sourceEntryPath = path.join(sourceDataPath, entry.name);
        const destinationEntryPath = path.join(destinationPath, entry.name);

        if (entry.isDirectory()) {
            await copyEntry(sourceEntryPath, destinationEntryPath);
            continue;
        }

        if (entry.isFile()) {
            await fsp.copyFile(sourceEntryPath, destinationEntryPath);
        }
    }
}

async function readBackupManifest(backupDir) {
    const manifestPath = path.join(backupDir, BACKUP_MANIFEST_FILE);

    if (!fs.existsSync(manifestPath)) {
        return null;
    }

    try {
        const raw = await fsp.readFile(manifestPath, 'utf8');
        return JSON.parse(raw);
    } catch (error) {
        return null;
    }
}

async function writeBackupManifest(backupDir, manifest) {
    const manifestPath = path.join(backupDir, BACKUP_MANIFEST_FILE);
    await fsp.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
}

function safeBackupDirPath(backupRoot, backupId) {
    const resolvedRoot = normalizePath(backupRoot);
    const resolvedTarget = normalizePath(path.join(resolvedRoot, String(backupId || '')));

    if (resolvedTarget === resolvedRoot || !resolvedTarget.startsWith(resolvedRoot + path.sep)) {
        throw new Error('Identificador de respaldo inválido.');
    }

    return resolvedTarget;
}

async function buildBackupRecord(backupRoot, backupId) {
    const backupDir = safeBackupDirPath(backupRoot, backupId);
    const manifest = await readBackupManifest(backupDir);
    const stat = await fsp.stat(backupDir);
    const createdAt = manifest?.created_at || stat.mtime.toISOString();
    const sizeBytes = manifest?.total_size_bytes || await getDirectorySize(backupDir);

    return {
        id: backupId,
        folder_name: backupId,
        path: backupDir,
        created_at: createdAt,
        created_at_label: formatHumanDate(createdAt),
        created_at_ms: dayjs(createdAt).isValid() ? dayjs(createdAt).valueOf() : stat.mtimeMs,
        size_bytes: sizeBytes,
        size_label: formatBytes(sizeBytes),
        mode: manifest?.mode || 'manual'
    };
}

async function performBackupSnapshot({ mode = 'manual', labelPrefix = 'backup' } = {}) {
    const sourceDataPath = getDataPath();
    const backupRoot = getEffectiveBackupRoot();
    ensureDir(backupRoot);

    const timestamp = formatBackupFolderTimestamp();
    let backupId = `${labelPrefix}-${timestamp}`;
    let finalBackupPath = path.join(backupRoot, backupId);
    let suffix = 1;
    while (fs.existsSync(finalBackupPath)) {
        backupId = `${labelPrefix}-${timestamp}-${suffix}`;
        finalBackupPath = path.join(backupRoot, backupId);
        suffix += 1;
    }

    const tempBackupPath = await fsp.mkdtemp(path.join(backupRoot, '.tmp-backup-'));
    const createdAt = new Date().toISOString();

    try {
        await fsp.mkdir(path.join(tempBackupPath, 'db'), { recursive: true });

        const db = getDb();
        if (!db) {
            throw new Error('La base de datos aún no está inicializada.');
        }

        await db.backup(path.join(tempBackupPath, 'db', 'reparacell.db'));
        await copyFolderContents(sourceDataPath, tempBackupPath, {
            skipDbFolder: true,
            skipManifestFile: true
        });

        const manifest = {
            id: backupId,
            mode,
            created_at: createdAt,
            source_data_path: sourceDataPath,
            backup_root: backupRoot,
            total_size_bytes: await getDirectorySize(tempBackupPath)
        };

        await writeBackupManifest(tempBackupPath, manifest);
        await fsp.rename(tempBackupPath, finalBackupPath);

        return {
            id: backupId,
            ...manifest,
            folder_name: backupId,
            path: finalBackupPath,
            created_at_label: formatHumanDate(createdAt),
            created_at_ms: dayjs(createdAt).valueOf(),
            size_label: formatBytes(manifest.total_size_bytes)
        };
    } catch (error) {
        await fsp.rm(tempBackupPath, { recursive: true, force: true }).catch(() => {});
        throw error;
    }
}

function runExclusive(task) {
    const next = backupQueue.then(task, task);
    backupQueue = next.catch(() => {});
    return next;
}

function getBackupSettings() {
    const settings = settingsService.getBackupSettings();
    const fallbackDestination = (() => {
        try {
            return getDefaultBackupRoot();
        } catch (error) {
            return '';
        }
    })();

    return {
        ...settings,
        destination: settings.destination || '',
        effective_destination: settings.destination || fallbackDestination,
        default_destination: fallbackDestination,
        max_backups: normalizeMaxBackups(settings.max_backups),
        auto_enabled: !!settings.auto_enabled,
        auto_interval_hours: DEFAULT_AUTO_BACKUP_INTERVAL_HOURS
    };
}

function updateBackupSettings(updates = {}) {
    if (Object.prototype.hasOwnProperty.call(updates, 'destination')) {
        const nextDestination = String(updates.destination ?? '').trim();
        if (nextDestination) {
            const resolvedDestination = normalizePath(nextDestination);
            const dataPath = path.resolve(getDataPath());
            if (resolvedDestination === dataPath || isPathInside(dataPath, resolvedDestination)) {
                throw new Error('La carpeta de backups no puede estar dentro de la carpeta de datos.');
            }
        }
    }

    return settingsService.updateBackupSettings(updates);
}

async function listBackups() {
    const backupRoot = getEffectiveBackupRoot();
    if (!fs.existsSync(backupRoot)) {
        return [];
    }

    const entries = await fsp.readdir(backupRoot, { withFileTypes: true });
    const backups = [];

    for (const entry of entries) {
        if (!entry.isDirectory()) {
            continue;
        }

        if (entry.name.startsWith('.tmp-')) {
            continue;
        }

        const backupId = entry.name;
        const backupDir = path.join(backupRoot, backupId);
        const manifest = await readBackupManifest(backupDir);
        if (!manifest && !backupId.startsWith('backup-')) {
            continue;
        }

        const stat = await fsp.stat(backupDir);
        const createdAt = manifest?.created_at || stat.mtime.toISOString();
        const sizeBytes = manifest?.total_size_bytes || await getDirectorySize(backupDir);
        backups.push({
            id: backupId,
            folder_name: backupId,
            path: backupDir,
            created_at: createdAt,
            created_at_label: formatHumanDate(createdAt),
            created_at_ms: dayjs(createdAt).isValid() ? dayjs(createdAt).valueOf() : stat.mtimeMs,
            size_bytes: sizeBytes,
            size_label: formatBytes(sizeBytes),
            mode: manifest?.mode || 'manual'
        });
    }

    backups.sort((a, b) => b.created_at_ms - a.created_at_ms);
    return backups;
}

async function deleteBackup(backupId) {
    return runExclusive(async () => {
        const backupRoot = getEffectiveBackupRoot();
        const backupDir = safeBackupDirPath(backupRoot, backupId);
        if (!fs.existsSync(backupDir)) {
            throw new Error('El respaldo seleccionado no existe.');
        }

        await fsp.rm(backupDir, { recursive: true, force: true });
        return listBackups();
    });
}

async function pruneOldBackups(maxBackups = DEFAULT_MAX_BACKUPS) {
    const limit = normalizeMaxBackups(maxBackups, DEFAULT_MAX_BACKUPS);
    const backups = await listBackups();
    const automaticBackups = backups.filter(backup => backup.mode === 'automatic');
    const toDelete = automaticBackups.slice(limit);

    for (const backup of toDelete) {
        await fsp.rm(backup.path, { recursive: true, force: true }).catch(() => {});
    }

    return {
        deleted: toDelete.map(backup => backup.id),
        kept: automaticBackups.slice(0, limit).map(backup => backup.id),
        limit
    };
}

async function createBackup(options = {}) {
    return runExclusive(() => performBackupSnapshot({
        mode: options.mode || 'manual',
        labelPrefix: options.labelPrefix || 'backup'
    }));
}

function shouldSkipAutoBackup(settings) {
    const lastAutoAt = String(settings.last_auto_backup_at || '').trim();
    if (lastAutoAt) {
        const lastAuto = dayjs(lastAutoAt);
        if (lastAuto.isValid()) {
            const hoursElapsed = dayjs().diff(lastAuto, 'hour', true);
            if (hoursElapsed < DEFAULT_AUTO_BACKUP_INTERVAL_HOURS) {
                return true;
            }
        }
    }
    return false;
}

async function maybeRunStartupBackup() {
    const settings = getBackupSettings();
    if (!settings.auto_enabled) {
        return null;
    }

    if (shouldSkipAutoBackup(settings)) {
        return { skipped: true, reason: 'interval', last_auto_backup_at: settings.last_auto_backup_at };
    }

    return runExclusive(async () => {
        const backup = await performBackupSnapshot({ mode: 'automatic' });
        await settingsService.updateBackupSettings({
            last_auto_backup_at: backup.created_at
        });
        await pruneOldBackups(settings.max_backups);
        return backup;
    });
}

async function runAutomaticBackup(reason = 'shutdown') {
    const settings = getBackupSettings();
    if (!settings.auto_enabled) {
        return null;
    }

    if (shouldSkipAutoBackup(settings)) {
        return null;
    }

    return runExclusive(async () => {
        const backup = await performBackupSnapshot({ mode: 'automatic', labelPrefix: 'backup' });
        await settingsService.updateBackupSettings({
            last_auto_backup_at: backup.created_at
        });
        await pruneOldBackups(settings.max_backups);
        return {
            ...backup,
            reason
        };
    });
}

async function restoreBackup(backupId) {
    return runExclusive(async () => {
        const backupRoot = getEffectiveBackupRoot();
        const sourceBackupDir = safeBackupDirPath(backupRoot, backupId);

        if (!fs.existsSync(sourceBackupDir)) {
            throw new Error('El respaldo seleccionado no existe.');
        }

        const safetyBackup = await performBackupSnapshot({
            mode: 'safety',
            labelPrefix: 'backup'
        });

        const dataPath = getDataPath();
        const userDataRoot = getUserDataRoot();
        const safetyBackupPath = path.join(backupRoot, safetyBackup.id);

        const restoreDirectory = async (targetDir, sourceDir) => {
            await fsp.rm(targetDir, { recursive: true, force: true }).catch(() => {});
            await fsp.mkdir(targetDir, { recursive: true });
            await copyFolderContents(sourceDir, targetDir, {
                skipManifestFile: true
            });
        };

        try {
            closeDatabase();
            await restoreDirectory(dataPath, sourceBackupDir);
            const initResult = initDatabase(userDataRoot);
            filesService.setFilesDataPath(initResult.dataPath);
            return {
                restored: backupId,
                safety_backup_id: safetyBackup.id
            };
        } catch (error) {
            console.error('Error restaurando respaldo, intentando recuperar el estado previo:', error);
            try {
                closeDatabase();
                await restoreDirectory(dataPath, safetyBackupPath);
                const initResult = initDatabase(userDataRoot);
                filesService.setFilesDataPath(initResult.dataPath);
            } catch (rollbackError) {
                console.error('No se pudo restaurar el backup de seguridad:', rollbackError);
            }

            throw new Error(`No se pudo restaurar el respaldo: ${error.message}`);
        }
    });
}

async function exportDataToZip(destinationFilePath) {
    return runExclusive(async () => {
        // 1. Crear un snapshot temporal de respaldo
        const backup = await performBackupSnapshot({ mode: 'manual', labelPrefix: 'export-tmp' });
        
        try {
            // 2. Comprimir el directorio del snapshot a un archivo ZIP usando adm-zip
            const zip = new AdmZip();
            zip.addLocalFolder(backup.path);
            
            await new Promise((resolve, reject) => {
                zip.writeZip(destinationFilePath, (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });

            // 3. Limpiar el directorio temporal creado
            await fsp.rm(backup.path, { recursive: true, force: true }).catch(() => {});

            const stat = await fsp.stat(destinationFilePath);
            return {
                success: true,
                filePath: destinationFilePath,
                size_bytes: stat.size,
                size_label: formatBytes(stat.size)
            };
        } catch (error) {
            // Limpiar en caso de error
            await fsp.rm(backup.path, { recursive: true, force: true }).catch(() => {});
            throw error;
        }
    });
}

async function importDataFromZip(zipFilePath) {
    return runExclusive(async () => {
        if (!fs.existsSync(zipFilePath)) {
            throw new Error('El archivo ZIP seleccionado no existe.');
        }

        const backupRoot = getEffectiveBackupRoot();
        const timestamp = formatBackupFolderTimestamp();
        const tempImportPath = path.join(backupRoot, `.import-tmp-${timestamp}`);
        ensureDir(tempImportPath);

        try {
            // 1. Descomprimir el archivo ZIP en la ruta temporal
            const zip = new AdmZip(zipFilePath);
            zip.extractAllTo(tempImportPath, true);

            // 2. Validar el contenido: debe existir db/reparacell.db
            const dbPath = path.join(tempImportPath, 'db', 'reparacell.db');
            if (!fs.existsSync(dbPath)) {
                throw new Error('El archivo ZIP no contiene una base de datos válida de FlashFix.');
            }

            // 3. Crear un backup de seguridad automático de los datos actuales
            const safetyBackup = await performBackupSnapshot({
                mode: 'safety',
                labelPrefix: 'backup'
            });

            const dataPath = getDataPath();
            const userDataRoot = getUserDataRoot();
            const safetyBackupPath = path.join(backupRoot, safetyBackup.id);

            const restoreDirectory = async (targetDir, sourceDir) => {
                await fsp.rm(targetDir, { recursive: true, force: true }).catch(() => {});
                await fsp.mkdir(targetDir, { recursive: true });
                await copyFolderContents(sourceDir, targetDir, {
                    skipManifestFile: true
                });
            };

            // 4. Sobrescribir los datos actuales con la carpeta temporal del ZIP
            try {
                closeDatabase();
                await restoreDirectory(dataPath, tempImportPath);
                const initResult = initDatabase(userDataRoot);
                filesService.setFilesDataPath(initResult.dataPath);

                // Limpiar la carpeta temporal del ZIP
                await fsp.rm(tempImportPath, { recursive: true, force: true }).catch(() => {});

                return {
                    success: true,
                    safety_backup_id: safetyBackup.id
                };
            } catch (error) {
                console.error('Error al restaurar importación, regresando al estado anterior:', error);
                try {
                    closeDatabase();
                    await restoreDirectory(dataPath, safetyBackupPath);
                    const initResult = initDatabase(userDataRoot);
                    filesService.setFilesDataPath(initResult.dataPath);
                } catch (rollbackError) {
                    console.error('No se pudo restaurar el backup de seguridad:', rollbackError);
                }
                throw error;
            }
        } catch (error) {
            // Limpiar carpeta temporal en caso de error
            await fsp.rm(tempImportPath, { recursive: true, force: true }).catch(() => {});
            throw error;
        }
    });
}

module.exports = {
    getBackupSettings,
    updateBackupSettings,
    createBackup,
    listBackups,
    restoreBackup,
    deleteBackup,
    pruneOldBackups,
    maybeRunStartupBackup,
    runAutomaticBackup,
    getDefaultBackupRoot,
    getEffectiveBackupRoot,
    exportDataToZip,
    importDataFromZip
};
