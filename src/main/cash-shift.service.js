const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const dayjs = require('dayjs');
const { getDb } = require('./database');
const { getPdfsDir } = require('./files.service');
const { getAppSettings } = require('./settings.service');
const {
    PDF_THEME,
    safeText,
    formatDate,
    drawHeader,
    drawSectionHeading,
    drawInfoCard,
    drawTableHeader,
    drawTableRow,
    drawSummaryBox,
    drawFooter
} = require('./pdf-layout');

function normalizeMoney(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return 0;
    return Math.round(amount * 100) / 100;
}

function formatMoney(value) {
    return normalizeMoney(value).toFixed(2);
}

function getActiveShift() {
    const db = getDb();
    return db.prepare(`
        SELECT *
        FROM cash_shifts
        WHERE status = 'Abierto'
        ORDER BY id DESC
        LIMIT 1
    `).get() || null;
}

function listShifts(limit = 30) {
    const db = getDb();
    const safeLimit = Math.max(1, Math.min(200, Number(limit) || 30));
    return db.prepare(`
        SELECT *
        FROM cash_shifts
        ORDER BY id DESC
        LIMIT ?
    `).all(safeLimit);
}

function openShift(data = {}) {
    const db = getDb();
    const existing = getActiveShift();
    if (existing) {
        throw new Error('Ya existe un turno de caja abierto.');
    }

    const openingCash = Math.max(0, normalizeMoney(data.opening_cash || 0));
    const openedBy = String(data.opened_by || 'Cajero').trim() || 'Cajero';
    const notes = String(data.notes || '').trim();
    const now = dayjs().toISOString();

    const info = db.prepare(`
        INSERT INTO cash_shifts (opened_by, opening_cash, status, notes, opened_at)
        VALUES (?, ?, 'Abierto', ?, ?)
    `).run(openedBy, openingCash, notes, now);

    return db.prepare('SELECT * FROM cash_shifts WHERE id = ?').get(info.lastInsertRowid);
}

function addMovement(data = {}) {
    const db = getDb();
    const active = getActiveShift();
    if (!active) {
        throw new Error('No hay un turno abierto. Abre un turno primero.');
    }

    const type = String(data.type || '').trim();
    if (!['Entrada', 'Salida'].includes(type)) {
        throw new Error('Tipo de movimiento inválido (debe ser Entrada o Salida).');
    }

    const amount = normalizeMoney(data.amount);
    if (amount <= 0) {
        throw new Error('El monto debe ser mayor a cero.');
    }

    const reason = String(data.reason || '').trim();
    if (!reason) {
        throw new Error('Escribe el concepto o motivo del movimiento.');
    }

    const now = dayjs().toISOString();
    const info = db.prepare(`
        INSERT INTO cash_movements (shift_id, type, amount, reason, created_at)
        VALUES (?, ?, ?, ?, ?)
    `).run(active.id, type, amount, reason, now);

    return db.prepare('SELECT * FROM cash_movements WHERE id = ?').get(info.lastInsertRowid);
}

function getShiftSummary(shiftId) {
    const db = getDb();
    const shift = shiftId
        ? db.prepare('SELECT * FROM cash_shifts WHERE id = ?').get(shiftId)
        : getActiveShift();

    if (!shift) return null;

    const startAt = shift.opened_at;
    const endAt = shift.closed_at || dayjs().toISOString();

    // 1. Ventas completadas en este turno o ventana de tiempo
    const sales = db.prepare(`
        SELECT id, folio, total, payment_method, credit_balance, status, created_at
        FROM sales
        WHERE status = 'Completada'
          AND (
              shift_id = @shiftId
              OR (shift_id IS NULL AND datetime(created_at) >= datetime(@startAt) AND datetime(created_at) <= datetime(@endAt))
          )
    `).all({ shiftId: shift.id, startAt, endAt });

    let salesCash = 0;
    let salesCard = 0;
    let salesTransfer = 0;
    let salesCredit = 0;
    let salesTotal = 0;

    const getSalePayments = db.prepare('SELECT method, amount FROM sale_payments WHERE sale_id = ?');

    for (const s of sales) {
        const total = normalizeMoney(s.total);
        const creditBal = normalizeMoney(s.credit_balance);
        salesTotal += total;
        salesCredit += creditBal;

        const payments = getSalePayments.all(s.id);
        if (payments.length > 0) {
            for (const p of payments) {
                const amt = normalizeMoney(p.amount);
                if (p.method === 'Efectivo') salesCash += amt;
                else if (p.method === 'Tarjeta') salesCard += amt;
                else if (p.method === 'Transferencia') salesTransfer += amt;
            }
        } else {
            // Fallback legacy para ventas sin filas en sale_payments
            if (s.payment_method === 'Efectivo') salesCash += total;
            else if (s.payment_method === 'Tarjeta') salesCard += total;
            else if (s.payment_method === 'Transferencia') salesTransfer += total;
        }
    }

    // 2. Abonos de órdenes de reparación fuera de Caja (evitar doble conteo con ventas vinculadas)
    const orderPayRow = db.prepare(`
        SELECT COALESCE(SUM(amount), 0) AS total
        FROM order_payments
        WHERE datetime(created_at) >= datetime(@startAt)
          AND datetime(created_at) <= datetime(@endAt)
          AND (note IS NULL OR note NOT LIKE '%[Cobrado en Venta%')
    `).get({ startAt, endAt });
    const orderPaymentsCash = normalizeMoney(orderPayRow?.total || 0);

    // 3. Abonos a cuentas de clientes (fiado)
    const customerPayRows = db.prepare(`
        SELECT method, amount
        FROM customer_payments
        WHERE datetime(created_at) >= datetime(@startAt)
          AND datetime(created_at) <= datetime(@endAt)
    `).all({ startAt, endAt });

    let customerPaymentsCash = 0;
    let customerPaymentsOther = 0;
    for (const cp of customerPayRows) {
        const amt = normalizeMoney(cp.amount);
        if (cp.method === 'Efectivo') customerPaymentsCash += amt;
        else customerPaymentsOther += amt;
    }

    // 4. Entradas y Salidas manuales de caja
    const movements = db.prepare(`
        SELECT *
        FROM cash_movements
        WHERE shift_id = ?
        ORDER BY datetime(created_at) DESC, id DESC
    `).all(shift.id);

    let cashInTotal = 0;
    let cashOutTotal = 0;
    for (const m of movements) {
        if (m.type === 'Entrada') cashInTotal += normalizeMoney(m.amount);
        else if (m.type === 'Salida') cashOutTotal += normalizeMoney(m.amount);
    }

    // 5. Devoluciones parciales registradas durante el turno
    const returnsRow = db.prepare(`
        SELECT COALESCE(SUM(total_refund), 0) AS total
        FROM sale_returns
        WHERE datetime(created_at) >= datetime(@startAt)
          AND datetime(created_at) <= datetime(@endAt)
    `).get({ startAt, endAt });
    const returnsTotal = normalizeMoney(returnsRow?.total || 0);

    const openingCash = normalizeMoney(shift.opening_cash);
    const expectedCash = normalizeMoney(
        openingCash +
        salesCash +
        orderPaymentsCash +
        customerPaymentsCash +
        cashInTotal -
        cashOutTotal -
        returnsTotal
    );

    return {
        shift,
        opening_cash: openingCash,
        sales_count: sales.length,
        sales_total: normalizeMoney(salesTotal),
        sales_cash: normalizeMoney(salesCash),
        sales_card: normalizeMoney(salesCard),
        sales_transfer: normalizeMoney(salesTransfer),
        sales_credit: normalizeMoney(salesCredit),
        order_payments_cash: orderPaymentsCash,
        customer_payments_cash: normalizeMoney(customerPaymentsCash),
        customer_payments_other: normalizeMoney(customerPaymentsOther),
        cash_in_total: normalizeMoney(cashInTotal),
        cash_out_total: normalizeMoney(cashOutTotal),
        returns_total: returnsTotal,
        expected_cash: expectedCash,
        movements
    };
}

function closeShift(data = {}) {
    const db = getDb();
    const active = getActiveShift();
    if (!active) {
        throw new Error('No hay un turno abierto para cerrar.');
    }

    const countedCash = Math.max(0, normalizeMoney(data.counted_cash ?? 0));
    const notes = String(data.notes || '').trim();
    const summary = getShiftSummary(active.id);
    const expectedCash = normalizeMoney(summary?.expected_cash ?? active.opening_cash);
    const difference = normalizeMoney(countedCash - expectedCash);
    const now = dayjs().toISOString();

    db.prepare(`
        UPDATE cash_shifts
        SET expected_cash = ?,
            counted_cash = ?,
            difference = ?,
            status = 'Cerrado',
            notes = ?,
            closed_at = ?
        WHERE id = ?
    `).run(expectedCash, countedCash, difference, notes || active.notes || '', now, active.id);

    return getShiftSummary(active.id);
}

async function generateShiftCutPdf(shiftId) {
    const summary = getShiftSummary(shiftId);
    if (!summary) {
        throw new Error('Turno no encontrado.');
    }

    return new Promise((resolve, reject) => {
        try {
            const appSettings = getAppSettings();
            const businessName = appSettings.business_name;
            const businessLogo = appSettings.business_logo;
            const pdfsDir = getPdfsDir();
            const shift = summary.shift;
            const cutType = shift.status === 'Cerrado' ? 'Corte Z (Cierre de Turno)' : 'Corte X (Parcial)';
            const filePath = path.join(pdfsDir, `Corte_Caja_T${shift.id}.pdf`);
            const doc = new PDFDocument({ margin: 42, size: 'A4' });
            const stream = fs.createWriteStream(filePath);

            doc.pipe(stream);

            drawHeader(doc, {
                businessName,
                businessLogo,
                title: cutType,
                subtitle: `Resumen operativo y arqueo de efectivo — Turno #${shift.id}`,
                badge: shift.status
            });

            const contentWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
            const cardsY = doc.y;
            const cardHeight = 112;
            const halfW = Math.round((contentWidth - 12) / 2);

            drawInfoCard(doc, {
                x: doc.page.margins.left,
                y: cardsY,
                w: halfW,
                h: cardHeight,
                title: 'Datos del turno',
                accentColor: PDF_THEME.primary,
                items: [
                    { label: 'Turno', value: `#${shift.id} (${safeText(shift.opened_by, 'Cajero')})`, valueColor: PDF_THEME.primary },
                    { label: 'Apertura', value: formatDate(shift.opened_at), valueColor: PDF_THEME.text },
                    { label: 'Cierre', value: shift.closed_at ? formatDate(shift.closed_at) : 'Turno abierto', valueColor: PDF_THEME.text }
                ]
            });

            const diffVal = shift.status === 'Cerrado'
                ? normalizeMoney(shift.difference)
                : 0;
            const diffColor = diffVal === 0 ? PDF_THEME.success : (diffVal > 0 ? PDF_THEME.primary : PDF_THEME.danger);

            drawInfoCard(doc, {
                x: doc.page.margins.left + halfW + 12,
                y: cardsY,
                w: contentWidth - halfW - 12,
                h: cardHeight,
                title: 'Arqueo de efectivo',
                accentColor: PDF_THEME.accent,
                items: [
                    { label: 'Esperado en caja', value: `$${formatMoney(summary.expected_cash)}`, valueColor: PDF_THEME.primary },
                    { label: 'Contado físico', value: shift.counted_cash != null ? `$${formatMoney(shift.counted_cash)}` : '--', valueColor: PDF_THEME.text },
                    { label: 'Diferencia', value: shift.status === 'Cerrado' ? `$${formatMoney(diffVal)}` : 'Pendiente', valueColor: diffColor }
                ]
            });

            doc.y = cardsY + cardHeight + 18;
            drawSectionHeading(doc, 'Desglose del turno', 'Ingresos, métodos de pago y movimientos');

            const lines = [
                { label: 'Fondo inicial', value: `$${formatMoney(summary.opening_cash)}` },
                { label: `Ventas en efectivo (${summary.sales_count} ventas totales)`, value: `$${formatMoney(summary.sales_cash)}` },
                { label: 'Ventas con tarjeta', value: `$${formatMoney(summary.sales_card)}` },
                { label: 'Ventas por transferencia', value: `$${formatMoney(summary.sales_transfer)}` },
                { label: 'Ventas a crédito (fiado)', value: `$${formatMoney(summary.sales_credit)}` },
                { label: 'Abonos de órdenes en taller', value: `$${formatMoney(summary.order_payments_cash)}` },
                { label: 'Abonos de clientes (efectivo)', value: `$${formatMoney(summary.customer_payments_cash)}` },
                { label: 'Entradas manuales de efectivo', value: `+$${formatMoney(summary.cash_in_total)}`, valueColor: PDF_THEME.success },
                { label: 'Salidas manuales de efectivo', value: `-$${formatMoney(summary.cash_out_total)}`, valueColor: PDF_THEME.danger },
                { label: 'Devoluciones en turno', value: `-$${formatMoney(summary.returns_total)}`, valueColor: PDF_THEME.danger },
                { label: 'Efectivo esperado en cajón', value: `$${formatMoney(summary.expected_cash)}`, valueColor: PDF_THEME.primary }
            ];

            const boxH = drawSummaryBox(doc, {
                x: doc.page.margins.left,
                y: doc.y,
                w: contentWidth,
                lines,
                highlightIndex: lines.length - 1,
                title: 'Resumen financiero'
            });
            doc.y += boxH + 16;

            if (summary.movements.length > 0) {
                drawSectionHeading(doc, 'Movimientos de caja', 'Entradas y salidas registradas');
                const widths = [
                    Math.round(contentWidth * 0.24),
                    Math.round(contentWidth * 0.16),
                    Math.round(contentWidth * 0.42),
                    contentWidth - Math.round(contentWidth * 0.24) - Math.round(contentWidth * 0.16) - Math.round(contentWidth * 0.42)
                ];
                drawTableHeader(doc, {
                    x: doc.page.margins.left,
                    y: doc.y,
                    widths,
                    labels: ['Fecha', 'Tipo', 'Concepto', 'Monto']
                });
                doc.y += 30;

                summary.movements.slice(0, 20).forEach((m, idx) => {
                    drawTableRow(doc, {
                        x: doc.page.margins.left,
                        y: doc.y,
                        widths,
                        values: [
                            formatDate(m.created_at),
                            m.type,
                            safeText(m.reason, '--'),
                            `${m.type === 'Salida' ? '-' : '+'}$${formatMoney(m.amount)}`
                        ],
                        fill: idx % 2 === 0 ? PDF_THEME.soft : '#ffffff',
                        textColors: [
                            PDF_THEME.text,
                            m.type === 'Salida' ? PDF_THEME.danger : PDF_THEME.success,
                            PDF_THEME.text,
                            m.type === 'Salida' ? PDF_THEME.danger : PDF_THEME.success
                        ]
                    });
                    doc.y += 30;
                });
            }

            drawFooter(
                doc,
                `${businessName} — ${cutType}`,
                `Generado ${dayjs().format('DD/MM/YYYY HH:mm')}`
            );

            doc.end();
            stream.on('finish', () => resolve(filePath));
            stream.on('error', reject);
        } catch (err) {
            reject(err);
        }
    });
}

module.exports = {
    getActiveShift,
    listShifts,
    openShift,
    addMovement,
    getShiftSummary,
    closeShift,
    generateShiftCutPdf
};
