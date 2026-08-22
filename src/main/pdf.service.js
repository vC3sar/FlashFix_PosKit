const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const dayjs = require('dayjs');
const { getPdfsDir } = require('./files.service');
const { getAppSettings } = require('./settings.service');
const {
    PDF_THEME,
    safeText,
    formatDate,
    formatMoney,
    ensureSpace,
    drawHeader,
    drawSectionHeading,
    drawInfoCard,
    drawCallout,
    drawSummaryBox,
    drawFlowTextSection,
    drawFooter
} = require('./pdf-layout');

const LEGACY_DEFAULT_WARRANTY_TERMS = 'La garantía cubre únicamente el trabajo realizado y/o la refacción instalada, siempre que el equipo no presente golpes, humedad, manipulación externa, software modificado o daños ajenos a la reparación realizada.';
const IMPROVED_DEFAULT_WARRANTY_TERMS = 'La garantía cubre únicamente el trabajo realizado y/o la refacción instalada por ReparaCell Cabada, siempre que la falla esté directamente relacionada con el servicio efectuado.\n\nNo cubre daños o fallas por golpes, caídas, presión, humedad, líquidos, sulfatación, sobrecalentamiento, uso de cargadores o accesorios genéricos/dañados, variaciones eléctricas, manipulación por terceros, apertura del equipo, reparaciones externas, software modificado, bloqueos de cuentas, virus, apps instaladas por el cliente, mal uso, desgaste, daños ocultos, fallas internas no detectables, fallas no reportadas o problemas ajenos a la reparación.\n\nEn equipos mojados, golpeados, previamente manipulados o reparados por terceros, no se garantiza el funcionamiento total, ya que pueden aparecer fallas posteriores aunque el servicio solicitado haya sido realizado correctamente.\n\nToda garantía queda sujeta a revisión técnica y se invalida si el equipo presenta señales de mal uso, daño físico, humedad, apertura, manipulación externa o alteraciones posteriores al servicio.';

function getWarrantyTermsText(order, appSettings) {
    const currentTerms = String(order?.warranty_terms || '').trim();
    const defaultTerms = appSettings?.default_warranty_terms || IMPROVED_DEFAULT_WARRANTY_TERMS;
    if (!currentTerms || currentTerms === LEGACY_DEFAULT_WARRANTY_TERMS) {
        return defaultTerms;
    }

    return currentTerms;
}

function getWorkDoneText(order) {
    const workDone = String(order?.work_done || '').trim();
    if (workDone) return workDone;

    const diagnosis = String(order?.diagnosis || '').trim();
    if (diagnosis) return diagnosis;

    return 'N/A';
}

async function generatePdf(order) {
    return new Promise(async (resolve, reject) => {
        try {
            const appSettings = getAppSettings();
            const businessName = appSettings.business_name;
            const businessLogo = appSettings.business_logo;

            const pdfsDir = getPdfsDir();
            const fileName = `Nota_Entrega_${order.folio}.pdf`;
            const filePath = path.join(pdfsDir, fileName);

            const doc = new PDFDocument({ margin: 42, size: 'A4' });
            const stream = fs.createWriteStream(filePath);
            
            doc.pipe(stream);

            let contactParts = [];
            if (appSettings.business_address) contactParts.push(appSettings.business_address);
            if (appSettings.business_phone) contactParts.push(`Tel: ${appSettings.business_phone}`);
            if (appSettings.business_whatsapp) contactParts.push(`WA: ${appSettings.business_whatsapp}`);
            if (appSettings.business_email) contactParts.push(appSettings.business_email);
            if (appSettings.business_social) contactParts.push(appSettings.business_social);
            const subtitleText = contactParts.length > 0 
                ? contactParts.join(' • ') 
                : 'Documento comercial y de respaldo técnico';

            drawHeader(doc, {
                businessName,
                businessLogo,
                title: 'Nota de entrega / garantía',
                subtitle: subtitleText,
                badge: `Folio ${order.folio}`
            });

            const contentWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
            const cardGap = 12;
            const cardHeight = 136;
            const leftCardWidth = Math.round((contentWidth * 0.54) - (cardGap / 2));
            const rightCardWidth = contentWidth - leftCardWidth - cardGap;
            const cardsY = doc.y;

            drawInfoCard(doc, {
                x: doc.page.margins.left,
                y: cardsY,
                w: leftCardWidth,
                h: cardHeight,
                title: 'Datos del cliente',
                accentColor: PDF_THEME.primary,
                items: [
                    { label: 'Nombre', value: safeText(order.customer_name, 'N/A') },
                    { label: 'Teléfono', value: safeText(order.customer_phone, 'N/A') },
                    { label: 'Recepción', value: formatDate(order.received_at) }
                ]
            });

            drawInfoCard(doc, {
                x: doc.page.margins.left + leftCardWidth + cardGap,
                y: cardsY,
                w: rightCardWidth,
                h: cardHeight,
                title: 'Datos del equipo',
                accentColor: PDF_THEME.accent,
                items: [
                    { label: 'Marca / modelo', value: safeText(`${order.device_brand || ''} ${order.device_model || ''}`, 'N/A') },
                    { label: 'IMEI / serie', value: safeText(order.imei_serial, 'N/A') },
                    { label: 'Entrega', value: order.delivered_at ? formatDate(order.delivered_at) : 'Pendiente' },
                    { label: 'Garantía hasta', value: order.warranty_until ? formatDate(order.warranty_until, 'DD/MM/YYYY') : 'N/A' }
                ]
            });

            doc.y = cardsY + cardHeight + 18;

            drawSectionHeading(doc, 'Servicio', 'Resumen técnico y económico');

            const issueHeight = drawCallout(doc, {
                x: doc.page.margins.left,
                y: doc.y,
                w: contentWidth,
                title: 'Falla reportada',
                body: safeText(order.reported_issue, 'N/A'),
                accentColor: PDF_THEME.warning
            });
            doc.y += issueHeight + 10;

            const workHeight = drawCallout(doc, {
                x: doc.page.margins.left,
                y: doc.y,
                w: contentWidth,
                title: 'Diagnóstico / trabajo a realizar',
                body: getWorkDoneText(order),
                accentColor: PDF_THEME.primary
            });
            doc.y += workHeight + 12;

            const summaryWidth = 240;
            const summaryX = doc.page.margins.left + contentWidth - summaryWidth;
            const summaryHeight = drawSummaryBox(doc, {
                x: summaryX,
                y: doc.y,
                w: summaryWidth,
                title: 'Resumen de costos',
                lines: [
                    { label: 'Costo total', value: `$${formatMoney(order.total_cost || 0)}` },
                    { label: 'Anticipo', value: `$${formatMoney(order.advance_payment || 0)}` },
                    { label: 'Saldo pendiente', value: `$${formatMoney(order.remaining_balance || 0)}`, valueColor: PDF_THEME.primary }
                ],
                highlightIndex: 2
            });
            doc.y += summaryHeight + 14;

            const warrantyText = getWarrantyTermsText(order, appSettings);
            ensureSpace(doc, 170);
            drawFlowTextSection(doc, {
                title: 'Condiciones de garantía',
                body: warrantyText,
                accentColor: PDF_THEME.danger
            });

            ensureSpace(doc, 200);
            doc.y += 42;

            const lineWidth = 190;
            const signatureY = doc.y + 36;
            const leftSignatureX = doc.page.margins.left + 22;
            const rightSignatureX = doc.page.width - doc.page.margins.right - lineWidth - 22;

            doc.save();
            doc.strokeColor(PDF_THEME.border).lineWidth(1)
                .moveTo(leftSignatureX, signatureY)
                .lineTo(leftSignatureX + lineWidth, signatureY)
                .stroke();
            doc.moveTo(rightSignatureX, signatureY)
                .lineTo(rightSignatureX + lineWidth, signatureY)
                .stroke();
            doc.restore();

            // Sello técnico
            const technicianStamp = appSettings.technician_stamp;
            if (technicianStamp && technicianStamp.startsWith('data:image')) {
                try {
                    const stampWidth = 85;
                    const stampHeight = 85;
                    const stampX = rightSignatureX + (lineWidth - stampWidth) / 2;
                    const stampY = signatureY - stampHeight + 5;
                    doc.save();
                    doc.opacity(0.85);
                    doc.image(technicianStamp, stampX, stampY, { width: stampWidth, height: stampHeight });
                    doc.restore();
                } catch (err) {
                    console.error('Error al agregar el sello del PDF:', err);
                }
            }

            doc.fillColor(PDF_THEME.muted).font('Helvetica').fontSize(9)
                .text('Firma del cliente', leftSignatureX, signatureY + 14, { width: lineWidth, align: 'center' });
            doc.text('Firma del técnico', rightSignatureX, signatureY + 14, { width: lineWidth, align: 'center' });

            const footerMsg = appSettings.pdf_footer_msg 
                ? appSettings.pdf_footer_msg.replace('{businessName}', businessName)
                : `Comprobante emitido por ${businessName}. Presenta este documento para revisión o garantía.`;

            drawFooter(
                doc,
                footerMsg,
                `Generado ${dayjs().format('DD/MM/YYYY HH:mm')}`
            );

            doc.end();

            stream.on('finish', () => {
                resolve(filePath);
            });
            stream.on('error', (err) => {
                reject(err);
            });
        } catch (error) {
            reject(error);
        }
    });
}

module.exports = {
    generatePdf
};
