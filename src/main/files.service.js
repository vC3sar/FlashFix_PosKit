const path = require('path');
const fs = require('fs');
const { getDb } = require('./database');
const { nanoid } = require('nanoid');

let dataPath;

function setFilesDataPath(path) {
    dataPath = path;
}

function getDataPath() {
    return dataPath;
}

function ensureDir(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    return dir;
}

function getEvidenceBaseDir() {
    return ensureDir(path.join(dataPath, 'evidencias'));
}

function getEvidenceDir(folio) {
    const dir = path.join(getEvidenceBaseDir(), folio);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    return dir;
}

function getPdfsDir() {
    const dir = path.join(dataPath, 'pdfs');
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    return dir;
}

function getEvidenceRelativePath(folio, fileName) {
    return path.join('evidencias', folio, fileName);
}

function getEvidenceAbsolutePath(relativePath) {
    return path.join(dataPath, relativePath);
}

function saveEvidencePhoto(orderId, folio, sourceFilePath, type) {
    const db = getDb();
    const evidenceDir = getEvidenceDir(folio);
    
    // validate if image
    const ext = path.extname(sourceFilePath).toLowerCase();
    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
    if (!allowedExts.includes(ext)) {
        throw new Error('Solo se permiten imágenes (.jpg, .png, .webp)');
    }

    const newFilename = `${type}-${nanoid(6)}${ext}`;
    const destinationPath = path.join(evidenceDir, newFilename);

    // Copiar el archivo
    fs.copyFileSync(sourceFilePath, destinationPath);

    // Guardar ruta relativa en DB
    const relativePath = path.join('evidencias', folio, newFilename);

    const insert = db.prepare(`
        INSERT INTO evidence_photos (order_id, type, file_path, original_name, created_at)
        VALUES (@order_id, @type, @file_path, @original_name, @created_at)
    `);

    insert.run({
        order_id: orderId,
        type: type,
        file_path: relativePath, // Guardar ruta relativa es más portable
        original_name: path.basename(sourceFilePath),
        created_at: new Date().toISOString()
    });

    return getEvidencePhotos(orderId);
}

function getEvidencePhotos(orderId) {
    const db = getDb();
    const photos = db.prepare('SELECT * FROM evidence_photos WHERE order_id = ? ORDER BY created_at DESC').all(orderId);
    
    // Convertir rutas relativas a absolutas para que el renderer las pueda leer (usando file:// o leyendo como base64, en Electron es mejor devolver la absolute path y que preload/renderer la cargue, o servir un protocolo. Como es local y `webSecurity: false` es inseguro, podemos leer el archivo y mandarlo como base64, o crear un custom protocol `reparacell://`. Para MVP, mandaremos la ruta absoluta que el frontend podrá intentar leer si disablemos webSecurity o usar un handler).
    // Mejor enfoque MVP: Enviar absolute path y que Electron maneje un protocolo `local://`
    
    return photos.map(p => ({
        ...p,
        absolute_path: path.join(dataPath, p.file_path)
    }));
}

function deleteEvidencePhoto(photoId) {
    const db = getDb();
    const photo = db.prepare('SELECT * FROM evidence_photos WHERE id = ?').get(photoId);
    
    if (photo) {
        const absolutePath = path.join(dataPath, photo.file_path);
        if (fs.existsSync(absolutePath)) {
            fs.unlinkSync(absolutePath);
        }
        db.prepare('DELETE FROM evidence_photos WHERE id = ?').run(photoId);
    }
}

function deleteOrderArtifacts(folio) {
    if (!dataPath || !folio) {
        return;
    }

    const evidenceDir = path.join(getEvidenceBaseDir(), String(folio));
    if (fs.existsSync(evidenceDir)) {
        fs.rmSync(evidenceDir, { recursive: true, force: true });
    }

    const pdfFile = path.join(getPdfsDir(), `Nota_Entrega_${folio}.pdf`);
    if (fs.existsSync(pdfFile)) {
        fs.unlinkSync(pdfFile);
    }
}

module.exports = {
    setFilesDataPath,
    getDataPath,
    getEvidenceBaseDir,
    getEvidenceDir,
    getEvidenceRelativePath,
    getEvidenceAbsolutePath,
    saveEvidencePhoto,
    getEvidencePhotos,
    deleteEvidencePhoto,
    deleteOrderArtifacts,
    getPdfsDir
};
