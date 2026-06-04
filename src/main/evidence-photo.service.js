const fs = require('fs');
const path = require('path');
const { imageSize } = require('image-size');
const { nanoid } = require('nanoid');
const { getDb } = require('./database');
const filesService = require('./files.service');

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

function slugify(value) {
    return String(value || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function getPhotoTypeDefinitions(deviceType) {
    const normalized = String(deviceType || '').toLowerCase();

    const catalog = {
        celular: [
            { order: 1, photo_type: 'frente-del-equipo', label: 'Frente del equipo' },
            { order: 2, photo_type: 'parte-trasera', label: 'Parte trasera' },
            { order: 3, photo_type: 'pantalla-encendida', label: 'Pantalla encendida' },
            { order: 4, photo_type: 'danio-visible', label: 'Daño visible' },
            { order: 5, photo_type: 'centro-de-carga', label: 'Centro de carga / parte inferior' },
            { order: 6, photo_type: 'accesorios-recibidos', label: 'Accesorios recibidos' },
            { order: 7, photo_type: 'despues-de-reparar', label: 'Después de reparar' }
        ],
        laptop: [
            { order: 1, photo_type: 'tapa-superior', label: 'Tapa superior' },
            { order: 2, photo_type: 'pantalla-encendida', label: 'Pantalla encendida' },
            { order: 3, photo_type: 'teclado', label: 'Teclado' },
            { order: 4, photo_type: 'laterales-puertos', label: 'Laterales / puertos' },
            { order: 5, photo_type: 'parte-inferior', label: 'Parte inferior' },
            { order: 6, photo_type: 'cargador-recibido', label: 'Cargador recibido' },
            { order: 7, photo_type: 'danio-visible', label: 'Daño visible' },
            { order: 8, photo_type: 'despues-de-reparar', label: 'Después de reparar' }
        ],
        tablet: [
            { order: 1, photo_type: 'frente', label: 'Frente' },
            { order: 2, photo_type: 'parte-trasera', label: 'Parte trasera' },
            { order: 3, photo_type: 'pantalla-encendida', label: 'Pantalla encendida' },
            { order: 4, photo_type: 'danio-visible', label: 'Daño visible' },
            { order: 5, photo_type: 'puerto-de-carga', label: 'Puerto de carga' },
            { order: 6, photo_type: 'accesorios-recibidos', label: 'Accesorios recibidos' },
            { order: 7, photo_type: 'despues-de-reparar', label: 'Después de reparar' }
        ],
        otro: [
            { order: 1, photo_type: 'foto-principal', label: 'Foto principal' },
            { order: 2, photo_type: 'danio-visible', label: 'Daño visible' },
            { order: 3, photo_type: 'accesorios-recibidos', label: 'Accesorios recibidos' },
            { order: 4, photo_type: 'despues-de-reparar', label: 'Después de reparar' }
        ]
    };

    return catalog[normalized] || catalog.otro;
}

function getPhotoDefinitionByType(deviceType, photoType) {
    return getPhotoTypeDefinitions(deviceType).find(item => item.photo_type === photoType) || null;
}

function getAllowedPhotoTypes(deviceType) {
    return getPhotoTypeDefinitions(deviceType).map(item => item.photo_type);
}

function getRequiredPhotosWithStatus(deviceType, uploadedTypes = []) {
    const uploadedSet = new Set(uploadedTypes);
    return getPhotoTypeDefinitions(deviceType).map(definition => ({
        ...definition,
        uploaded: uploadedSet.has(definition.photo_type)
    }));
}

function ensureBufferIsImage(file) {
    if (!file || !Buffer.isBuffer(file.buffer)) {
        throw new Error('No se recibió una imagen válida.');
    }

    if (file.size > MAX_UPLOAD_BYTES) {
        throw new Error('La imagen excede el tamaño máximo de 10 MB.');
    }

    if (!String(file.mimetype || '').startsWith('image/')) {
        throw new Error('Solo se permiten archivos de imagen.');
    }

    let dimensions;
    try {
        dimensions = imageSize(file.buffer);
    } catch (err) {
        throw new Error('La imagen no tiene un formato compatible.');
    }

    if (!dimensions || !dimensions.width || !dimensions.height) {
        throw new Error('No fue posible leer las dimensiones de la imagen.');
    }

    return dimensions;
}

function mimeToExtension(mimeType, originalName) {
    const mime = String(mimeType || '').toLowerCase();
    const mapping = {
        'image/jpeg': '.jpg',
        'image/jpg': '.jpg',
        'image/png': '.png',
        'image/webp': '.webp'
    };

    if (mapping[mime]) {
        return mapping[mime];
    }

    const ext = path.extname(originalName || '').toLowerCase();
    if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
        return ext === '.jpeg' ? '.jpg' : ext;
    }

    return '.jpg';
}

function getUniqueFileName(targetDir, baseName, extension) {
    let candidate = `${baseName}${extension}`;
    let counter = 2;

    while (fs.existsSync(path.join(targetDir, candidate))) {
        candidate = `${baseName}-${counter}${extension}`;
        counter += 1;
    }

    return candidate;
}

function getOrderEvidencePhotos(orderId) {
    const db = getDb();
    const photos = db.prepare(`
        SELECT *
        FROM evidence_photos
        WHERE order_id = ?
        ORDER BY datetime(created_at) DESC, id DESC
    `).all(orderId);

    return photos.map(photo => ({
        ...photo,
        absolute_path: filesService.getEvidenceAbsolutePath(photo.file_path)
    }));
}

function getSessionEvidencePhotos(orderId, sessionId) {
    const db = getDb();
    const photos = db.prepare(`
        SELECT *
        FROM evidence_photos
        WHERE order_id = ? AND session_id = ?
        ORDER BY datetime(created_at) DESC, id DESC
    `).all(orderId, sessionId);

    return photos.map(photo => ({
        ...photo,
        absolute_path: filesService.getEvidenceAbsolutePath(photo.file_path)
    }));
}

function getUploadedTypesForSession(orderId, sessionId) {
    const db = getDb();
    const rows = db.prepare(`
        SELECT photo_type
        FROM evidence_photos
        WHERE order_id = ? AND session_id = ?
        GROUP BY photo_type
    `).all(orderId, sessionId);

    return rows.map(row => row.photo_type);
}

function saveEvidencePhoto({ order, session, photoType, file }) {
    const db = getDb();
    const definition = getPhotoDefinitionByType(order.device_type, photoType);

    if (!definition) {
        throw new Error('El tipo de foto no es válido para este equipo.');
    }

    const dimensions = ensureBufferIsImage(file);
    const extension = mimeToExtension(file.mimetype, file.originalname);
    const evidenceDir = filesService.getEvidenceDir(order.folio);
    const sequencePrefix = definition.order
        ? String(definition.order).padStart(2, '0')
        : '00';
    const safeBaseName = `${sequencePrefix}-${definition.photo_type}`;
    const fileName = getUniqueFileName(evidenceDir, safeBaseName, extension);
    const absolutePath = path.join(evidenceDir, fileName);
    const relativePath = filesService.getEvidenceRelativePath(order.folio, fileName);

    fs.writeFileSync(absolutePath, file.buffer);

    const insert = db.prepare(`
        INSERT INTO evidence_photos (
            order_id, session_id, type, photo_type, file_path, original_name,
            mime_type, size_bytes, width, height, created_at
        ) VALUES (
            @order_id, @session_id, @type, @photo_type, @file_path, @original_name,
            @mime_type, @size_bytes, @width, @height, @created_at
        )
    `);

    const now = new Date().toISOString();
    const info = insert.run({
        order_id: order.id,
        session_id: session?.id || null,
        type: definition.photo_type,
        photo_type: definition.photo_type,
        file_path: relativePath,
        original_name: file.originalname || file.filename || path.basename(fileName),
        mime_type: file.mimetype || 'image/jpeg',
        size_bytes: file.size || file.buffer.length,
        width: dimensions.width,
        height: dimensions.height,
        created_at: now
    });

    return db.prepare('SELECT * FROM evidence_photos WHERE id = ?').get(info.lastInsertRowid);
}

function deleteEvidencePhoto(photoId) {
    const db = getDb();
    const photo = db.prepare('SELECT * FROM evidence_photos WHERE id = ?').get(photoId);

    if (!photo) {
        return null;
    }

    const absolutePath = filesService.getEvidenceAbsolutePath(photo.file_path);
    if (fs.existsSync(absolutePath)) {
        fs.unlinkSync(absolutePath);
    }

    db.prepare('DELETE FROM evidence_photos WHERE id = ?').run(photoId);
    return photo;
}

function buildPhotoRowsWithAbsolutePath(rows) {
    return rows.map(photo => ({
        ...photo,
        absolute_path: filesService.getEvidenceAbsolutePath(photo.file_path)
    }));
}

module.exports = {
    MAX_UPLOAD_BYTES,
    getPhotoTypeDefinitions,
    getPhotoDefinitionByType,
    getAllowedPhotoTypes,
    getRequiredPhotosWithStatus,
    getOrderEvidencePhotos,
    getSessionEvidencePhotos,
    getUploadedTypesForSession,
    saveEvidencePhoto,
    deleteEvidencePhoto,
    buildPhotoRowsWithAbsolutePath,
    slugify
};
