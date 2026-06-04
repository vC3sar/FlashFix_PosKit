const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const dayjs = require('dayjs');
const { getPdfsDir } = require('./files.service');
const { generateOrderQR } = require('./qr.service');
const { getDb } = require('./database');

async function generatePdf(order) {
    return new Promise(async (resolve, reject) => {
        try {
            const db = getDb();
            const getBusinessName = db.prepare("SELECT value FROM settings WHERE key = 'business_name'");
            const businessName = getBusinessName.get()?.value || 'ReparaCell Cabada';

            const pdfsDir = getPdfsDir();
            const fileName = `Nota_Entrega_${order.folio}.pdf`;
            const filePath = path.join(pdfsDir, fileName);

            const doc = new PDFDocument({ margin: 50, size: 'A4' });
            const stream = fs.createWriteStream(filePath);
            
            doc.pipe(stream);

            // Cabecera
            doc.fontSize(24).font('Helvetica-Bold').text(businessName, { align: 'center' });
            doc.moveDown(0.5);
            doc.fontSize(12).font('Helvetica').text('Nota de Entrega / Garantía', { align: 'center' });
            doc.moveDown(1);

            // Datos de la orden
            doc.fontSize(12).font('Helvetica-Bold').text(`Folio: ${order.folio}`, { align: 'right' });
            doc.moveDown(1);

            const yPos = doc.y;

            // Columna 1: Cliente
            doc.font('Helvetica-Bold').text('Datos del Cliente:', 50, yPos);
            doc.font('Helvetica').text(`Nombre: ${order.customer_name || 'N/A'}`);
            doc.text(`Teléfono: ${order.customer_phone || 'N/A'}`);
            
            // Columna 2: Equipo
            doc.font('Helvetica-Bold').text('Datos del Equipo:', 300, yPos);
            doc.font('Helvetica').text(`Marca/Modelo: ${order.device_brand} ${order.device_model}`);
            doc.text(`IMEI/Serie: ${order.imei_serial || 'N/A'}`);

            doc.moveDown(2);
            doc.x = 50;

            // Fechas
            const receivedAt = dayjs(order.received_at).format('DD/MM/YYYY HH:mm');
            const deliveredAt = order.delivered_at ? dayjs(order.delivered_at).format('DD/MM/YYYY HH:mm') : 'Pendiente';
            const warrantyUntil = order.warranty_until ? dayjs(order.warranty_until).format('DD/MM/YYYY') : 'N/A';

            doc.font('Helvetica-Bold').text('Fechas:');
            doc.font('Helvetica').text(`Recepción: ${receivedAt}`);
            doc.text(`Entrega: ${deliveredAt}`);
            doc.text(`Garantía válida hasta: ${warrantyUntil}`);
            doc.moveDown(1);

            // Trabajo
            doc.font('Helvetica-Bold').text('Falla Reportada:');
            doc.font('Helvetica').text(order.reported_issue || 'N/A');
            doc.moveDown();

            doc.font('Helvetica-Bold').text('Trabajo Realizado:');
            doc.font('Helvetica').text(order.work_done || 'N/A');
            doc.moveDown();

            // Costos
            doc.font('Helvetica-Bold').text('Resumen de Costos:');
            doc.font('Helvetica').text(`Costo Total: $${order.total_cost || 0}`);
            doc.text(`Anticipo: $${order.advance_payment || 0}`);
            doc.text(`Saldo Pendiente: $${order.remaining_balance || 0}`);
            doc.moveDown(2);

            // Condiciones
            doc.font('Helvetica-Bold').text('Condiciones de Garantía:');
            doc.fontSize(10).font('Helvetica').text(order.warranty_terms || 'Sin términos de garantía especificados.', { align: 'justify' });
            doc.moveDown(2);

            // Firmas
            const signatureY = doc.y + 50;
            doc.moveTo(100, signatureY).lineTo(250, signatureY).stroke();
            doc.moveTo(350, signatureY).lineTo(500, signatureY).stroke();

            doc.text('Firma del Cliente', 100, signatureY + 5, { width: 150, align: 'center' });
            doc.text('Firma del Técnico', 350, signatureY + 5, { width: 150, align: 'center' });

            // QR Code
            try {
                const qrDataUrl = await generateOrderQR(order.folio);
                if (qrDataUrl) {
                    // Extract base64 part
                    const base64Data = qrDataUrl.replace(/^data:image\/png;base64,/, "");
                    const imgBuffer = Buffer.from(base64Data, 'base64');
                    // Place QR in bottom right corner
                    doc.image(imgBuffer, 450, doc.page.height - 150, { width: 100 });
                }
            } catch (err) {
                console.error("No se pudo agregar QR al PDF", err);
            }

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
