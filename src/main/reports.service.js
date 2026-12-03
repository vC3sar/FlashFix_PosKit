const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const dayjs = require('dayjs');
require('dayjs/locale/es');
const { getDb } = require('./database');
const { getPdfsDir } = require('./files.service');
const { getAppSettings } = require('./settings.service');
const {
    PDF_THEME,
    safeText,
    formatDate,
    ensureSpace,
    drawHeader,
    drawSectionHeading,
    drawInfoCard,
    drawTableHeader,
    drawTableRow,
    drawSummaryBox,
    drawFooter
} = require('./pdf-layout');

dayjs.locale('es');

function normalizeMoney(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return 0;
    return Math.round(amount * 100) / 100;
}

function formatMoney(value) {
    return normalizeMoney(value).toFixed(2);
}

function getReportData(params = {}) {
    const db = getDb();
    const type = params.type || 'consolidated'; // 'sales', 'orders', 'consolidated'
    
    // Configurar fechas límites
    let startDate = params.startDate ? dayjs(params.startDate).startOf('day').toISOString() : dayjs().subtract(30, 'day').startOf('day').toISOString();
    let endDate = params.endDate ? dayjs(params.endDate).endOf('day').toISOString() : dayjs().endOf('day').toISOString();

    const sqlParams = { startDate, endDate };

    // 1. OBTENER VENTAS
    let sales = [];
    let salesKpis = {
        total_revenue: 0,
        count: 0,
        average_ticket: 0,
        cancelled_count: 0,
        cancelled_revenue: 0,
        by_method: {}
    };

    if (type === 'sales' || type === 'consolidated') {
        sales = db.prepare(`
            SELECT * FROM sales 
            WHERE datetime(created_at) >= datetime(@startDate) 
              AND datetime(created_at) <= datetime(@endDate)
            ORDER BY datetime(created_at) DESC
        `).all(sqlParams);

        const getSalePayments = db.prepare('SELECT method, amount FROM sale_payments WHERE sale_id = ?');
        sales.forEach(sale => {
            const total = normalizeMoney(sale.total);
            if (sale.status === 'Completada') {
                salesKpis.total_revenue += total;
                salesKpis.count += 1;
                const payments = getSalePayments.all(sale.id);
                if (payments.length > 0) {
                    payments.forEach(p => {
                        const amt = normalizeMoney(p.amount);
                        salesKpis.by_method[p.method] = normalizeMoney((salesKpis.by_method[p.method] || 0) + amt);
                    });
                    if (normalizeMoney(sale.credit_balance) > 0) {
                        salesKpis.by_method['Crédito'] = normalizeMoney((salesKpis.by_method['Crédito'] || 0) + normalizeMoney(sale.credit_balance));
                    }
                } else {
                    salesKpis.by_method[sale.payment_method] = normalizeMoney((salesKpis.by_method[sale.payment_method] || 0) + total);
                }
            } else if (sale.status === 'Cancelada') {
                salesKpis.cancelled_revenue += total;
                salesKpis.cancelled_count += 1;
            }
        });

        salesKpis.total_revenue = normalizeMoney(salesKpis.total_revenue);
        salesKpis.cancelled_revenue = normalizeMoney(salesKpis.cancelled_revenue);
        salesKpis.average_ticket = salesKpis.count > 0 ? normalizeMoney(salesKpis.total_revenue / salesKpis.count) : 0;
    }

    // 2. OBTENER ÓRDENES
    let orders = [];
    let orderPayments = [];
    let ordersKpis = {
        count: 0,
        delivered_count: 0,
        total_cost: 0,
        advance_payments: 0,
        remaining_balance: 0,
        payments_received: 0, // Abonos recibidos en este período
        payments_count: 0
    };

    if (type === 'orders' || type === 'consolidated') {
        orders = db.prepare(`
            SELECT * FROM orders 
            WHERE trashed_at IS NULL 
              AND datetime(created_at) >= datetime(@startDate) 
              AND datetime(created_at) <= datetime(@endDate)
            ORDER BY datetime(created_at) DESC
        `).all(sqlParams);

        orders.forEach(order => {
            ordersKpis.count += 1;
            ordersKpis.total_cost += normalizeMoney(order.total_cost);
            ordersKpis.advance_payments += normalizeMoney(order.advance_payment);
            ordersKpis.remaining_balance += normalizeMoney(order.remaining_balance);
            if (order.status === 'Entregado') {
                ordersKpis.delivered_count += 1;
            }
        });

        // Abonos recibidos dentro del rango de fechas
        orderPayments = db.prepare(`
            SELECT op.*, o.folio AS order_folio, o.customer_name AS order_customer_name
            FROM order_payments op
            JOIN orders o ON op.order_id = o.id
            WHERE datetime(op.created_at) >= datetime(@startDate) 
              AND datetime(op.created_at) <= datetime(@endDate)
            ORDER BY datetime(op.created_at) DESC
        `).all(sqlParams);

        orderPayments.forEach(pay => {
            ordersKpis.payments_received += normalizeMoney(pay.amount);
            ordersKpis.payments_count += 1;
        });

        ordersKpis.total_cost = normalizeMoney(ordersKpis.total_cost);
        ordersKpis.advance_payments = normalizeMoney(ordersKpis.advance_payments);
        ordersKpis.remaining_balance = normalizeMoney(ordersKpis.remaining_balance);
        ordersKpis.payments_received = normalizeMoney(ordersKpis.payments_received);
    }

    // 3. DATOS CONSOLIDADOS
    const cashTotal = normalizeMoney(salesKpis.total_revenue + ordersKpis.payments_received);

    return {
        type,
        startDate,
        endDate,
        startDateFormatted: dayjs(startDate).format('LL'),
        endDateFormatted: dayjs(endDate).format('LL'),
        typeName: type === 'sales' ? 'Ventas' : type === 'orders' ? 'Taller y Órdenes' : 'Reporte Consolidado',
        cashTotal,
        salesKpis,
        ordersKpis,
        sales,
        orders,
        orderPayments
    };
}

async function generateReportPdf(reportData) {
    return new Promise((resolve, reject) => {
        try {
            const appSettings = getAppSettings();
            const businessName = appSettings.business_name;
            const businessLogo = appSettings.business_logo;
            const pdfsDir = getPdfsDir();
            const fileName = `Reporte_${reportData.type}_${dayjs().format('YYYYMMDD_HHmmss')}.pdf`;
            const filePath = path.join(pdfsDir, fileName);

            const doc = new PDFDocument({ margin: 42, size: 'A4' });
            const stream = fs.createWriteStream(filePath);

            doc.pipe(stream);

            // Cabecera Principal
            drawHeader(doc, {
                businessName,
                businessLogo,
                title: `Reporte de ${reportData.typeName}`,
                subtitle: `Rango: del ${dayjs(reportData.startDate).format('DD/MM/YYYY')} al ${dayjs(reportData.endDate).format('DD/MM/YYYY')}`,
                badge: `Caja Total: $${formatMoney(reportData.cashTotal)}`
            });

            const contentWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
            const cardGap = 12;
            const cardHeight = 110;
            const cardsY = doc.y;

            // Ficha de Resumen Financiero General
            if (reportData.type === 'consolidated') {
                const w = Math.round((contentWidth * 0.5) - (cardGap / 2));
                drawInfoCard(doc, {
                    x: doc.page.margins.left,
                    y: cardsY,
                    w: w,
                    h: cardHeight,
                    title: 'Resumen de Ingresos (Caja)',
                    accentColor: PDF_THEME.primary,
                    items: [
                        { label: 'Caja Total Recibida', value: `$${formatMoney(reportData.cashTotal)}`, valueColor: PDF_THEME.primary },
                        { label: 'Ventas Directas', value: `$${formatMoney(reportData.salesKpis.total_revenue)}` },
                        { label: 'Abonos de Taller', value: `$${formatMoney(reportData.ordersKpis.payments_received)}` }
                    ]
                });

                drawInfoCard(doc, {
                    x: doc.page.margins.left + w + cardGap,
                    y: cardsY,
                    w: contentWidth - w - cardGap,
                    h: cardHeight,
                    title: 'Resumen Operativo',
                    accentColor: PDF_THEME.accent,
                    items: [
                        { label: 'Cantidad de Ventas', value: String(reportData.salesKpis.count) },
                        { label: 'Nuevas Órdenes', value: String(reportData.ordersKpis.count) },
                        { label: 'Órdenes Entregadas', value: String(reportData.ordersKpis.delivered_count) }
                    ]
                });
                doc.y = cardsY + cardHeight + 20;

            } else if (reportData.type === 'sales') {
                const w = Math.round((contentWidth * 0.5) - (cardGap / 2));
                drawInfoCard(doc, {
                    x: doc.page.margins.left,
                    y: cardsY,
                    w: w,
                    h: cardHeight,
                    title: 'Resumen de Ventas',
                    accentColor: PDF_THEME.primary,
                    items: [
                        { label: 'Total Facturado', value: `$${formatMoney(reportData.salesKpis.total_revenue)}`, valueColor: PDF_THEME.primary },
                        { label: 'Ventas Completadas', value: String(reportData.salesKpis.count) },
                        { label: 'Ticket Promedio', value: `$${formatMoney(reportData.salesKpis.average_ticket)}` }
                    ]
                });

                // Métodos de Pago
                const methodLines = Object.entries(reportData.salesKpis.by_method).map(([method, total]) => {
                    return { label: method, value: `$${formatMoney(total)}` };
                });
                if (methodLines.length === 0) {
                    methodLines.push({ label: 'Sin cobros registrados', value: '$0.00' });
                }

                drawInfoCard(doc, {
                    x: doc.page.margins.left + w + cardGap,
                    y: cardsY,
                    w: contentWidth - w - cardGap,
                    h: cardHeight,
                    title: 'Ventas por Método de Pago',
                    accentColor: PDF_THEME.success,
                    items: methodLines.slice(0, 3)
                });
                doc.y = cardsY + cardHeight + 20;

            } else if (reportData.type === 'orders') {
                const w = Math.round((contentWidth * 0.5) - (cardGap / 2));
                drawInfoCard(doc, {
                    x: doc.page.margins.left,
                    y: cardsY,
                    w: w,
                    h: cardHeight,
                    title: 'Resumen Financiero Taller',
                    accentColor: PDF_THEME.primary,
                    items: [
                        { label: 'Abonos Recibidos', value: `$${formatMoney(reportData.ordersKpis.payments_received)}`, valueColor: PDF_THEME.primary },
                        { label: 'Costo Total de Órdenes', value: `$${formatMoney(reportData.ordersKpis.total_cost)}` },
                        { label: 'Saldo Pendiente por Cobrar', value: `$${formatMoney(reportData.ordersKpis.remaining_balance)}`, valueColor: PDF_THEME.warning }
                    ]
                });

                drawInfoCard(doc, {
                    x: doc.page.margins.left + w + cardGap,
                    y: cardsY,
                    w: contentWidth - w - cardGap,
                    h: cardHeight,
                    title: 'Métricas de Órdenes',
                    accentColor: PDF_THEME.accent,
                    items: [
                        { label: 'Nuevas Órdenes Ingresadas', value: String(reportData.ordersKpis.count) },
                        { label: 'Órdenes Entregadas en Período', value: String(reportData.ordersKpis.delivered_count) },
                        { label: 'Cantidad de Abonos Registrados', value: String(reportData.ordersKpis.payments_count) }
                    ]
                });
                doc.y = cardsY + cardHeight + 20;
            }

            // SECCIÓN: TABLAS DE DETALLES
            // 1. Tabla de Ventas
            if (reportData.sales && reportData.sales.length > 0) {
                ensureSpace(doc, 100);
                drawSectionHeading(doc, 'Detalle de Ventas', 'Ventas directas registradas en el período');

                const tableX = doc.page.margins.left;
                const tableWidths = [
                    Math.round(contentWidth * 0.18), // Folio
                    Math.round(contentWidth * 0.16), // Fecha
                    Math.round(contentWidth * 0.28), // Cliente
                    Math.round(contentWidth * 0.16), // Método
                    Math.round(contentWidth * 0.10), // Estado
                    contentWidth - Math.round(contentWidth * 0.18) - Math.round(contentWidth * 0.16) - Math.round(contentWidth * 0.28) - Math.round(contentWidth * 0.16) - Math.round(contentWidth * 0.10) // Total
                ];

                drawTableHeader(doc, {
                    x: tableX,
                    y: doc.y,
                    widths: tableWidths,
                    labels: ['Folio', 'Fecha', 'Cliente', 'Método', 'Estado', 'Total']
                });
                doc.y += 32;

                reportData.sales.forEach((sale, index) => {
                    const rowHeight = 24;
                    if (doc.y + rowHeight > doc.page.height - doc.page.margins.bottom - 40) {
                        doc.addPage();
                        drawSectionHeading(doc, 'Detalle de Ventas', 'Continuación');
                        drawTableHeader(doc, {
                            x: tableX,
                            y: doc.y,
                            widths: tableWidths,
                            labels: ['Folio', 'Fecha', 'Cliente', 'Método', 'Estado', 'Total']
                        });
                        doc.y += 32;
                    }

                    drawTableRow(doc, {
                        x: tableX,
                        y: doc.y,
                        widths: tableWidths,
                        values: [
                            sale.folio,
                            dayjs(sale.created_at).format('DD/MM/YY'),
                            safeText(sale.customer_name, 'Público general'),
                            sale.payment_method,
                            sale.status,
                            `$${formatMoney(sale.total)}`
                        ],
                        fill: index % 2 === 0 ? PDF_THEME.soft : '#ffffff',
                        textColors: [
                            PDF_THEME.text,
                            PDF_THEME.text,
                            PDF_THEME.text,
                            PDF_THEME.text,
                            sale.status === 'Cancelada' ? PDF_THEME.danger : PDF_THEME.success,
                            PDF_THEME.primary
                        ]
                    });
                    doc.y += rowHeight + 2;
                });
                doc.y += 18;
            }

            // 2. Tabla de Órdenes
            if (reportData.orders && reportData.orders.length > 0) {
                ensureSpace(doc, 100);
                drawSectionHeading(doc, 'Detalle de Órdenes Recibidas', 'Órdenes de servicio creadas en el período');

                const tableX = doc.page.margins.left;
                const tableWidths = [
                    Math.round(contentWidth * 0.16), // Folio
                    Math.round(contentWidth * 0.26), // Cliente
                    Math.round(contentWidth * 0.22), // Equipo
                    Math.round(contentWidth * 0.14), // Estado
                    Math.round(contentWidth * 0.11), // Total
                    contentWidth - Math.round(contentWidth * 0.16) - Math.round(contentWidth * 0.26) - Math.round(contentWidth * 0.22) - Math.round(contentWidth * 0.14) - Math.round(contentWidth * 0.11) // Saldo
                ];

                drawTableHeader(doc, {
                    x: tableX,
                    y: doc.y,
                    widths: tableWidths,
                    labels: ['Folio', 'Cliente', 'Equipo', 'Estado', 'Costo', 'Saldo']
                });
                doc.y += 32;

                reportData.orders.forEach((order, index) => {
                    const rowHeight = 24;
                    if (doc.y + rowHeight > doc.page.height - doc.page.margins.bottom - 40) {
                        doc.addPage();
                        drawSectionHeading(doc, 'Detalle de Órdenes', 'Continuación');
                        drawTableHeader(doc, {
                            x: tableX,
                            y: doc.y,
                            widths: tableWidths,
                            labels: ['Folio', 'Cliente', 'Equipo', 'Estado', 'Costo', 'Saldo']
                        });
                        doc.y += 32;
                    }

                    const deviceText = `${order.device_brand || ''} ${order.device_model || ''}`.trim() || 'Desconocido';

                    drawTableRow(doc, {
                        x: tableX,
                        y: doc.y,
                        widths: tableWidths,
                        values: [
                            order.folio,
                            safeText(order.customer_name, 'Sin nombre'),
                            safeText(deviceText, 'N/A'),
                            order.status,
                            `$${formatMoney(order.total_cost)}`,
                            `$${formatMoney(order.remaining_balance)}`
                        ],
                        fill: index % 2 === 0 ? PDF_THEME.soft : '#ffffff',
                        textColors: [
                            PDF_THEME.text,
                            PDF_THEME.text,
                            PDF_THEME.text,
                            order.status === 'Cancelado' ? PDF_THEME.danger : order.status === 'Listo para entregar' || order.status === 'Entregado' ? PDF_THEME.success : PDF_THEME.warning,
                            PDF_THEME.text,
                            order.remaining_balance > 0 ? PDF_THEME.warning : PDF_THEME.text
                        ]
                    });
                    doc.y += rowHeight + 2;
                });
                doc.y += 18;
            }

            // 3. Tabla de Abonos de Taller
            if (reportData.orderPayments && reportData.orderPayments.length > 0) {
                ensureSpace(doc, 100);
                drawSectionHeading(doc, 'Detalle de Abonos / Anticipos', 'Cobros aplicados a órdenes de servicio en el período');

                const tableX = doc.page.margins.left;
                const tableWidths = [
                    Math.round(contentWidth * 0.16), // Folio Orden
                    Math.round(contentWidth * 0.18), // Fecha
                    Math.round(contentWidth * 0.28), // Cliente
                    Math.round(contentWidth * 0.18), // Método
                    contentWidth - Math.round(contentWidth * 0.16) - Math.round(contentWidth * 0.18) - Math.round(contentWidth * 0.28) - Math.round(contentWidth * 0.18) // Monto
                ];

                drawTableHeader(doc, {
                    x: tableX,
                    y: doc.y,
                    widths: tableWidths,
                    labels: ['Folio Orden', 'Fecha', 'Cliente', 'Método', 'Monto']
                });
                doc.y += 32;

                reportData.orderPayments.forEach((pay, index) => {
                    const rowHeight = 24;
                    if (doc.y + rowHeight > doc.page.height - doc.page.margins.bottom - 40) {
                        doc.addPage();
                        drawSectionHeading(doc, 'Detalle de Abonos', 'Continuación');
                        drawTableHeader(doc, {
                            x: tableX,
                            y: doc.y,
                            widths: tableWidths,
                            labels: ['Folio Orden', 'Fecha', 'Cliente', 'Método', 'Monto']
                        });
                        doc.y += 32;
                    }

                    drawTableRow(doc, {
                        x: tableX,
                        y: doc.y,
                        widths: tableWidths,
                        values: [
                            pay.order_folio,
                            dayjs(pay.created_at).format('DD/MM/YY HH:mm'),
                            safeText(pay.order_customer_name, 'Sin nombre'),
                            pay.payment_method,
                            `$${formatMoney(pay.amount)}`
                        ],
                        fill: index % 2 === 0 ? PDF_THEME.soft : '#ffffff',
                        textColors: [
                            PDF_THEME.text,
                            PDF_THEME.text,
                            PDF_THEME.text,
                            PDF_THEME.text,
                            PDF_THEME.success
                        ]
                    });
                    doc.y += rowHeight + 2;
                });
            }

            // Pie de página final
            drawFooter(
                doc,
                `Reporte financiero emitido por ${businessName}. Confidencial e interno.`,
                `Generado el ${dayjs().format('DD/MM/YYYY [a las] HH:mm')}`
            );

            doc.end();

            stream.on('finish', () => resolve(filePath));
            stream.on('error', reject);
        } catch (error) {
            reject(error);
        }
    });
}

module.exports = {
    getReportData,
    generateReportPdf
};
