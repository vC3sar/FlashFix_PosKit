const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const dayjs = require('dayjs');
const QRCode = require('qrcode');
const { getDb } = require('./database');
const { getAppSettings } = require('./settings.service');
const { getPdfsDir } = require('./files.service');
const {
    PDF_THEME,
    safeText,
    formatDate,
    formatMoney,
    drawHeader,
    drawInfoCard,
    drawSectionHeading,
    drawSummaryBox
} = require('./pdf-layout');

function getNextQuotationFolio() {
    const db = getDb();
    const row = db.prepare(`
        SELECT folio FROM quotations
        WHERE folio LIKE 'COT-%'
        ORDER BY id DESC LIMIT 1
    `).get();

    if (!row || !row.folio) {
        return 'COT-1001';
    }

    const match = row.folio.match(/COT-(\d+)/);
    if (match) {
        const nextNum = parseInt(match[1], 10) + 1;
        return `COT-${nextNum}`;
    }

    // Fallback if custom format was used
    const countRow = db.prepare('SELECT COUNT(*) as cnt FROM quotations').get();
    return `COT-${1001 + (countRow?.cnt || 0)}`;
}

function normalizeMoney(val) {
    const n = parseFloat(val);
    return isNaN(n) ? 0 : Math.max(0, n);
}

function createQuotation(data = {}) {
    const db = getDb();
    const folio = data.folio?.trim() || getNextQuotationFolio();
    const now = dayjs().toISOString();

    const partsCost = normalizeMoney(data.parts_cost);
    const laborCost = normalizeMoney(data.labor_cost);
    let totalCost = normalizeMoney(data.total_cost);
    if (!totalCost && (partsCost > 0 || laborCost > 0)) {
        totalCost = partsCost + laborCost;
    }

    const stmt = db.prepare(`
        INSERT INTO quotations (
            folio, customer_name, customer_phone, device_brand, device_model, device_type,
            reported_issue, diagnosis, parts_cost, labor_cost, total_cost,
            estimated_time, warranty_days, validity_days, internal_notes, status,
            created_at, updated_at
        ) VALUES (
            @folio, @customer_name, @customer_phone, @device_brand, @device_model, @device_type,
            @reported_issue, @diagnosis, @parts_cost, @labor_cost, @total_cost,
            @estimated_time, @warranty_days, @validity_days, @internal_notes, @status,
            @created_at, @updated_at
        )
    `);

    const result = stmt.run({
        folio,
        customer_name: (data.customer_name || '').trim(),
        customer_phone: (data.customer_phone || '').trim(),
        device_brand: (data.device_brand || '').trim(),
        device_model: (data.device_model || '').trim(),
        device_type: (data.device_type || 'Celular').trim(),
        reported_issue: (data.reported_issue || '').trim(),
        diagnosis: (data.diagnosis || '').trim(),
        parts_cost: partsCost,
        labor_cost: laborCost,
        total_cost: totalCost,
        estimated_time: (data.estimated_time || '').trim(),
        warranty_days: parseInt(data.warranty_days, 10) || 30,
        validity_days: parseInt(data.validity_days, 10) || 15,
        internal_notes: (data.internal_notes || '').trim(),
        status: data.status || 'Pendiente',
        created_at: now,
        updated_at: now
    });

    return getQuotationById(result.lastInsertRowid);
}

function getQuotationById(id) {
    const db = getDb();
    return db.prepare('SELECT * FROM quotations WHERE id = ?').get(id);
}

function getQuotationByFolio(folio) {
    const db = getDb();
    return db.prepare('SELECT * FROM quotations WHERE folio = ?').get(folio);
}

function listQuotations(filters = {}) {
    const db = getDb();
    let whereClauses = [];
    let params = {};

    if (filters.search) {
        whereClauses.push(`(
            folio LIKE @search OR
            customer_name LIKE @search OR
            customer_phone LIKE @search OR
            device_brand LIKE @search OR
            device_model LIKE @search
        )`);
        params.search = `%${filters.search.trim()}%`;
    }

    if (filters.status && filters.status !== 'all') {
        whereClauses.push('status = @status');
        params.status = filters.status;
    }

    const where = whereClauses.length ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const limit = parseInt(filters.limit, 10) || 50;
    const offset = parseInt(filters.offset, 10) || 0;

    const countSql = `SELECT COUNT(*) as total FROM quotations ${where}`;
    const total = db.prepare(countSql).get(params)?.total || 0;

    const dataSql = `
        SELECT * FROM quotations
        ${where}
        ORDER BY created_at DESC
        LIMIT @limit OFFSET @offset
    `;

    const data = db.prepare(dataSql).all({ ...params, limit, offset });

    return { data, total, limit, offset };
}

function updateQuotation(id, data = {}) {
    const db = getDb();
    const existing = getQuotationById(id);
    if (!existing) {
        throw new Error('Cotización no encontrada');
    }

    const partsCost = data.parts_cost !== undefined ? normalizeMoney(data.parts_cost) : existing.parts_cost;
    const laborCost = data.labor_cost !== undefined ? normalizeMoney(data.labor_cost) : existing.labor_cost;
    let totalCost = data.total_cost !== undefined ? normalizeMoney(data.total_cost) : existing.total_cost;
    if (data.total_cost === undefined && (data.parts_cost !== undefined || data.labor_cost !== undefined)) {
        totalCost = partsCost + laborCost;
    }

    const now = dayjs().toISOString();

    const stmt = db.prepare(`
        UPDATE quotations SET
            customer_name = @customer_name,
            customer_phone = @customer_phone,
            device_brand = @device_brand,
            device_model = @device_model,
            device_type = @device_type,
            reported_issue = @reported_issue,
            diagnosis = @diagnosis,
            parts_cost = @parts_cost,
            labor_cost = @labor_cost,
            total_cost = @total_cost,
            estimated_time = @estimated_time,
            warranty_days = @warranty_days,
            validity_days = @validity_days,
            internal_notes = @internal_notes,
            status = @status,
            updated_at = @updated_at
        WHERE id = @id
    `);

    stmt.run({
        id,
        customer_name: data.customer_name !== undefined ? (data.customer_name || '').trim() : existing.customer_name,
        customer_phone: data.customer_phone !== undefined ? (data.customer_phone || '').trim() : existing.customer_phone,
        device_brand: data.device_brand !== undefined ? (data.device_brand || '').trim() : existing.device_brand,
        device_model: data.device_model !== undefined ? (data.device_model || '').trim() : existing.device_model,
        device_type: data.device_type !== undefined ? (data.device_type || 'Celular').trim() : existing.device_type,
        reported_issue: data.reported_issue !== undefined ? (data.reported_issue || '').trim() : existing.reported_issue,
        diagnosis: data.diagnosis !== undefined ? (data.diagnosis || '').trim() : existing.diagnosis,
        parts_cost: partsCost,
        labor_cost: laborCost,
        total_cost: totalCost,
        estimated_time: data.estimated_time !== undefined ? (data.estimated_time || '').trim() : existing.estimated_time,
        warranty_days: data.warranty_days !== undefined ? (parseInt(data.warranty_days, 10) || 30) : existing.warranty_days,
        validity_days: data.validity_days !== undefined ? (parseInt(data.validity_days, 10) || 15) : existing.validity_days,
        internal_notes: data.internal_notes !== undefined ? (data.internal_notes || '').trim() : existing.internal_notes,
        status: data.status || existing.status,
        updated_at: now
    });

    return getQuotationById(id);
}

function deleteQuotation(id) {
    const db = getDb();
    return db.prepare('DELETE FROM quotations WHERE id = ?').run(id);
}

function convertQuotationToOrder(quotationId, orderId) {
    const db = getDb();
    const now = dayjs().toISOString();
    return db.prepare(`
        UPDATE quotations SET
            status = 'Convertida',
            converted_order_id = ?,
            updated_at = ?
        WHERE id = ?
    `).run(orderId, now, quotationId);
}

async function generateQuotationTicket(quotation) {
    const item = typeof quotation === 'object' && quotation.id ? quotation : getQuotationById(quotation);
    if (!item) {
        throw new Error('Cotización no encontrada');
    }

    return new Promise(async (resolve, reject) => {
        try {
            const appSettings = getAppSettings();
            const businessName = appSettings.business_name || 'ReparaCell Cabada';
            const businessLogo = appSettings.business_logo;
            const pdfsDir = getPdfsDir();
            const filePath = path.join(pdfsDir, `Cotizacion_${item.folio}.pdf`);
            const doc = new PDFDocument({ margin: 42, size: 'A4' });
            const stream = fs.createWriteStream(filePath);

            doc.pipe(stream);

            // Encabezado
            drawHeader(doc, {
                businessName,
                businessLogo,
                title: 'Cotización de Servicio Técnico',
                subtitle: 'Presupuesto de reparación listo para consulta o aprobación del cliente',
                badge: `Folio ${item.folio}`
            });

            const contentWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
            const cardGap = 12;
            const cardHeight = 110;
            const halfWidth = Math.round((contentWidth - cardGap) / 2);
            const cardsY = doc.y;

            // Tarjeta 1: Cliente
            drawInfoCard(doc, {
                x: doc.page.margins.left,
                y: cardsY,
                w: halfWidth,
                h: cardHeight,
                title: 'Datos del cliente',
                accentColor: PDF_THEME.primary,
                items: [
                    { label: 'Nombre', value: item.customer_name || 'Cliente de mostrador' },
                    { label: 'Teléfono / WhatsApp', value: item.customer_phone || 'Sin teléfono' },
                    { label: 'Fecha de cotización', value: formatDate(item.created_at, 'DD/MM/YYYY HH:mm') }
                ]
            });

            // Tarjeta 2: Equipo
            drawInfoCard(doc, {
                x: doc.page.margins.left + halfWidth + cardGap,
                y: cardsY,
                w: halfWidth,
                h: cardHeight,
                title: 'Datos del equipo',
                accentColor: PDF_THEME.accent,
                items: [
                    { label: 'Equipo', value: `${item.device_brand || ''} ${item.device_model || ''}`.trim() || 'No especificado' },
                    { label: 'Tipo', value: item.device_type || 'Celular' },
                    { label: 'Estado', value: item.status || 'Pendiente' }
                ]
            });

            doc.y = cardsY + cardHeight + 16;

            // Sección: Falla y Trabajo
            drawSectionHeading(doc, 'Detalle de la reparación', 'Falla reportada y diagnóstico propuesto');

            const sectionBoxY = doc.y;
            const sectionBoxH = 88;
            doc.save();
            doc.roundedRect(doc.page.margins.left, sectionBoxY, contentWidth, sectionBoxH, 10)
                .fillAndStroke(PDF_THEME.soft, PDF_THEME.border);
            doc.restore();

            doc.fillColor(PDF_THEME.muted).font('Helvetica-Bold').fontSize(8.5)
                .text('FALLA REPORTADA:', doc.page.margins.left + 14, sectionBoxY + 12);
            doc.fillColor(PDF_THEME.text).font('Helvetica').fontSize(9.5)
                .text(safeText(item.reported_issue, 'No especificada'), doc.page.margins.left + 14, sectionBoxY + 24, {
                    width: contentWidth - 28
                });

            doc.fillColor(PDF_THEME.muted).font('Helvetica-Bold').fontSize(8.5)
                .text('DIAGNÓSTICO / TRABAJO ESTIMADO:', doc.page.margins.left + 14, sectionBoxY + 48);
            doc.fillColor(PDF_THEME.text).font('Helvetica').fontSize(9.5)
                .text(safeText(item.diagnosis, 'Diagnóstico en revisión'), doc.page.margins.left + 14, sectionBoxY + 60, {
                    width: contentWidth - 28
                });

            doc.y = sectionBoxY + sectionBoxH + 16;

            // Sección: Costos y Condiciones
            drawSectionHeading(doc, 'Presupuesto y condiciones');

            const summaryWidth = Math.round(contentWidth * 0.55);
            const qrCardWidth = contentWidth - summaryWidth - cardGap;
            const summaryY = doc.y;

            const summaryLines = [
                { label: 'Refacciones / Piezas', value: `$${formatMoney(item.parts_cost || 0)}` },
                { label: 'Mano de obra', value: `$${formatMoney(item.labor_cost || 0)}` },
                { label: 'Tiempo estimado de entrega', value: item.estimated_time || 'Por definir' },
                { label: 'Garantía propuesta', value: `${item.warranty_days || 30} días` },
                { label: 'Vigencia del presupuesto', value: `${item.validity_days || 15} días` },
                { label: 'COSTO TOTAL ESTIMADO', value: `$${formatMoney(item.total_cost || 0)}`, valueColor: PDF_THEME.primary }
            ];

            drawSummaryBox(doc, {
                x: doc.page.margins.left,
                y: summaryY,
                w: summaryWidth,
                title: 'Desglose de costos',
                lines: summaryLines,
                highlightIndex: summaryLines.length - 1
            });

            // Tarjeta de QR y Código textual
            const qrX = doc.page.margins.left + summaryWidth + cardGap;
            const qrCardH = 200;

            doc.save();
            doc.roundedRect(qrX, summaryY, qrCardWidth, qrCardH, 12)
                .fillAndStroke(PDF_THEME.soft, PDF_THEME.border);
            doc.restore();

            doc.fillColor(PDF_THEME.muted).font('Helvetica-Bold').fontSize(8.5)
                .text('CÓDIGO DE COTIZACIÓN', qrX + 12, summaryY + 14, { width: qrCardWidth - 24, align: 'center' });

            doc.fillColor(PDF_THEME.primary).font('Helvetica-Bold').fontSize(16)
                .text(item.folio, qrX + 12, summaryY + 28, { width: qrCardWidth - 24, align: 'center' });

            // Generar código QR
            try {
                const qrContent = `Cotización ${item.folio} - ${businessName}\nCliente: ${item.customer_name}\nEquipo: ${item.device_brand} ${item.device_model}\nTotal: $${item.total_cost}\nVigencia: ${item.validity_days || 15} días`;
                const qrBuffer = await QRCode.toBuffer(qrContent, {
                    errorCorrectionLevel: 'M',
                    margin: 1,
                    width: 110
                });
                const qrImageX = qrX + Math.round((qrCardWidth - 110) / 2);
                doc.image(qrBuffer, qrImageX, summaryY + 54, { width: 110, height: 110 });
            } catch (qrErr) {
                console.error('Error generando QR para PDF de cotización:', qrErr);
            }

            doc.fillColor(PDF_THEME.muted).font('Helvetica').fontSize(7.5)
                .text('Escanea para validar cotización', qrX + 12, summaryY + 172, {
                    width: qrCardWidth - 24,
                    align: 'center'
                });

            // Nota al pie
            doc.y = summaryY + Math.max(qrCardH, 190) + 16;
            doc.fillColor(PDF_THEME.muted).font('Helvetica-Oblique').fontSize(8)
                .text(`* Precios y tiempos sujetos a disponibilidad de refacciones y a la vigencia indicada (${item.validity_days || 15} días a partir de la emisión). Este documento es informativo y no representa una orden de servicio iniciada hasta su aceptación formal.`, doc.page.margins.left, doc.y, {
                    width: contentWidth,
                    align: 'center'
                });

            doc.end();

            stream.on('finish', () => resolve(filePath));
            stream.on('error', reject);
        } catch (err) {
            reject(err);
        }
    });
}

module.exports = {
    getNextQuotationFolio,
    createQuotation,
    getQuotationById,
    getQuotationByFolio,
    listQuotations,
    updateQuotation,
    deleteQuotation,
    convertQuotationToOrder,
    generateQuotationTicket
};
