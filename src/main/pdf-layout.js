const dayjs = require('dayjs');

const PDF_THEME = {
    primary: '#0f5bdc',
    accent: '#38bdf8',
    text: '#0b1220',
    muted: '#5d6b7c',
    soft: '#f8fbff',
    softAlt: '#eef3f8',
    border: '#d8e1ea',
    success: '#16a34a',
    warning: '#d97706',
    danger: '#dc2626'
};

function safeText(value, fallback = 'N/A') {
    const text = String(value ?? '').trim();
    return text || fallback;
}

function formatDate(value, pattern = 'DD/MM/YYYY HH:mm', fallback = 'N/A') {
    const date = dayjs(value);
    return date.isValid() ? date.format(pattern) : fallback;
}

function formatMoney(value) {
    const amount = Number(value) || 0;
    return amount.toFixed(2);
}

function getContentWidth(doc) {
    const { left, right } = doc.page.margins;
    return doc.page.width - left - right;
}

function ensureSpace(doc, neededHeight) {
    const bottomLimit = doc.page.height - doc.page.margins.bottom;
    if (doc.y + neededHeight > bottomLimit) {
        doc.addPage();
        return true;
    }
    return false;
}

function drawHeader(doc, { businessName, businessLogo, title, subtitle, badge }) {
    const { left, right, top } = doc.page.margins;
    const width = getContentWidth(doc);
    const x = left;
    const y = top;
    const height = 92;
    let textOffsetX = 32;

    doc.save();
    doc.roundedRect(x, y, width, height, 14).fillAndStroke(PDF_THEME.soft, PDF_THEME.border);
    doc.rect(x, y, width, 6).fill(PDF_THEME.primary);
    doc.roundedRect(x + 14, y + 18, 5, 54, 3).fill(PDF_THEME.accent);
    doc.restore();

    if (businessLogo && businessLogo.startsWith('data:image')) {
        try {
            // Intenta renderizar el logo base64
            doc.image(businessLogo, x + 24, y + 18, { fit: [54, 54], align: 'center', valign: 'center' });
            textOffsetX = 88; // Desplazar el texto a la derecha
        } catch (e) {
            // Si falla al cargar, ignorarlo
        }
    }

    doc.fillColor(PDF_THEME.text).font('Helvetica-Bold').fontSize(20)
        .text(safeText(businessName, 'ReparaCell Cabada'), x + textOffsetX, y + 18, {
            width: width - textOffsetX - 158,
            ellipsis: true
        });

    doc.fillColor(PDF_THEME.primary).font('Helvetica-Bold').fontSize(12)
        .text(safeText(title, ''), x + textOffsetX, y + 46, {
            width: width - textOffsetX - 158,
            ellipsis: true
        });

    doc.fillColor(PDF_THEME.muted).font('Helvetica').fontSize(9.5)
        .text(safeText(subtitle, ''), x + textOffsetX, y + 64, {
            width: width - textOffsetX - 158,
            ellipsis: true
        });

    if (badge) {
        const badgeText = safeText(badge, '');
        const badgeWidth = Math.min(148, Math.max(92, doc.widthOfString(badgeText) + 24));
        const badgeX = x + width - badgeWidth - 18;
        doc.save();
        doc.roundedRect(badgeX, y + 29, badgeWidth, 28, 14).fillAndStroke(PDF_THEME.softAlt, PDF_THEME.border);
        doc.restore();
        doc.fillColor(PDF_THEME.primary).font('Helvetica-Bold').fontSize(9.5)
            .text(badgeText, badgeX + 12, y + 38, {
                width: badgeWidth - 24,
                align: 'center'
            });
    }

    doc.y = y + height + 18;
}

function drawSectionHeading(doc, title, subtitle = '') {
    const width = getContentWidth(doc);
    const x = doc.page.margins.left;

    doc.fillColor(PDF_THEME.text).font('Helvetica-Bold').fontSize(12.5)
        .text(safeText(title, ''), x, doc.y, { width });

    if (subtitle) {
        doc.moveDown(0.15);
        doc.fillColor(PDF_THEME.muted).font('Helvetica').fontSize(9.5)
            .text(subtitle, { width });
    }

    const lineY = doc.y + 8;
    doc.save();
    doc.lineWidth(1).strokeColor(PDF_THEME.border)
        .moveTo(x, lineY)
        .lineTo(x + width, lineY)
        .stroke();
    doc.restore();
    doc.y = lineY + 12;
}

function drawInfoCard(doc, { x, y, w, h, title, items = [], accentColor = PDF_THEME.primary }) {
    doc.save();
    doc.roundedRect(x, y, w, h, 12).fillAndStroke(PDF_THEME.soft, PDF_THEME.border);
    doc.rect(x, y, 5, h).fill(accentColor);
    doc.restore();

    doc.fillColor(PDF_THEME.muted).font('Helvetica-Bold').fontSize(8.5)
        .text(safeText(title, '').toUpperCase(), x + 14, y + 12, { width: w - 28 });

    let currentY = y + 28;
    const innerWidth = w - 28;
    items.forEach((item, index) => {
        const label = safeText(item.label, '');
        const value = safeText(item.value, 'N/A');
        if (!label) return;

        doc.fillColor(PDF_THEME.muted).font('Helvetica').fontSize(8)
            .text(label, x + 14, currentY, { width: innerWidth, lineBreak: false });

        doc.fillColor(item.valueColor || PDF_THEME.text).font('Helvetica-Bold').fontSize(10.5)
            .text(value, x + 14, currentY + 10, {
                width: innerWidth,
                height: 13,
                ellipsis: true,
                lineBreak: false
            });

        currentY += index === items.length - 1 ? 22 : 24;
    });
}

function drawKeyValueGrid(doc, { x, y, w, labels = [] }) {
    doc.save();
    doc.roundedRect(x, y, w, 14 + labels.length * 34, 10).fillAndStroke(PDF_THEME.soft, PDF_THEME.border);
    doc.restore();

    let currentY = y + 12;
    labels.forEach((entry, index) => {
        doc.fillColor(PDF_THEME.muted).font('Helvetica').fontSize(8)
            .text(safeText(entry.label, ''), x + 12, currentY, { width: w - 24 });
        doc.fillColor(entry.valueColor || PDF_THEME.text).font('Helvetica-Bold').fontSize(10.5)
            .text(safeText(entry.value, 'N/A'), x + 12, currentY + 10, { width: w - 24 });
        currentY += 34;

        if (index < labels.length - 1) {
            doc.save();
            doc.strokeColor(PDF_THEME.border).lineWidth(1)
                .moveTo(x + 12, currentY - 5)
                .lineTo(x + w - 12, currentY - 5)
                .stroke();
            doc.restore();
        }
    });
}

function drawTableHeader(doc, { x, y, widths, labels }) {
    const totalWidth = widths.reduce((sum, width) => sum + width, 0);
    doc.save();
    doc.roundedRect(x, y, totalWidth, 26, 8).fillAndStroke(PDF_THEME.primary, PDF_THEME.primary);
    doc.restore();

    let currentX = x;
    labels.forEach((label, index) => {
        doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(8.5)
            .text(label, currentX + 10, y + 8, {
                width: widths[index] - 20,
                align: index === labels.length - 1 ? 'right' : 'left',
                lineBreak: false
            });
        currentX += widths[index];
    });
}

function drawTableRow(doc, { x, y, widths, values, fill = null, textColors = [] }) {
    const totalWidth = widths.reduce((sum, width) => sum + width, 0);
    const height = values.height || 28;
    if (fill) {
        doc.save();
        doc.roundedRect(x, y, totalWidth, height, 8).fillAndStroke(fill, PDF_THEME.border);
        doc.restore();
    } else {
        doc.save();
        doc.roundedRect(x, y, totalWidth, height, 8).strokeColor(PDF_THEME.border).lineWidth(1).stroke();
        doc.restore();
    }

    let currentX = x;
    values.forEach((value, index) => {
        const color = textColors[index] || PDF_THEME.text;
        doc.fillColor(color).font(index === 0 ? 'Helvetica' : 'Helvetica-Bold').fontSize(9)
            .text(safeText(value, ''), currentX + 10, y + 8, {
                width: widths[index] - 20,
                align: index === values.length - 1 ? 'right' : 'left'
            });
        currentX += widths[index];
    });
}

function drawSummaryBox(doc, { x, y, w, lines = [], highlightIndex = -1, title = 'Resumen' }) {
    const rowHeight = lines.length > 3 ? 28 : 26;
    const h = 18 + lines.length * rowHeight + 18;

    doc.save();
    doc.roundedRect(x, y, w, h, 12).fillAndStroke(PDF_THEME.soft, PDF_THEME.border);
    doc.rect(x, y, w, 4).fill(PDF_THEME.accent);
    doc.restore();

    doc.fillColor(PDF_THEME.text).font('Helvetica-Bold').fontSize(10.5)
        .text(title, x + 14, y + 14, { width: w - 28 });

    let currentY = y + 34;
    lines.forEach((line, index) => {
        const isHighlight = index === highlightIndex;
        if (index > 0) {
            doc.save();
            doc.strokeColor(PDF_THEME.border).lineWidth(1)
                .moveTo(x + 14, currentY - 5)
                .lineTo(x + w - 14, currentY - 5)
                .stroke();
            doc.restore();
        }

        doc.fillColor(PDF_THEME.muted).font(isHighlight ? 'Helvetica-Bold' : 'Helvetica').fontSize(isHighlight ? 9.5 : 9)
            .text(safeText(line.label, ''), x + 14, currentY, { width: w - 88 });
        doc.fillColor(isHighlight ? PDF_THEME.primary : (line.valueColor || PDF_THEME.text))
            .font('Helvetica-Bold').fontSize(isHighlight ? 13.5 : 10.5)
            .text(safeText(line.value, '0.00'), x + 14, currentY - 1, {
                width: w - 28,
                align: 'right'
            });

        currentY += rowHeight;
    });

    return h;
}

function drawCallout(doc, { x, y, w, title, body, accentColor = PDF_THEME.primary }) {
    const bodyHeight = doc.heightOfString(body, { width: w - 28, align: 'justify' });
    const h = 18 + bodyHeight + (title ? 18 : 0) + 18;

    doc.save();
    doc.roundedRect(x, y, w, h, 12).fillAndStroke(PDF_THEME.soft, PDF_THEME.border);
    doc.rect(x, y, 5, h).fill(accentColor);
    doc.restore();

    let currentY = y + 14;
    if (title) {
        doc.fillColor(PDF_THEME.text).font('Helvetica-Bold').fontSize(10.5)
            .text(title, x + 14, currentY, { width: w - 28 });
        currentY += 16;
    }

    doc.fillColor(PDF_THEME.muted).font('Helvetica').fontSize(9.5)
        .text(body, x + 14, currentY, { width: w - 28, align: 'justify' });

    return h;
}

function drawFlowTextSection(doc, { title, subtitle = '', body, accentColor = PDF_THEME.primary }) {
    const width = getContentWidth(doc);
    const x = doc.page.margins.left;
    const bottomLimit = doc.page.height - doc.page.margins.bottom;
    const bodyHeight = doc.heightOfString(body, {
        width: width - 28,
        align: 'justify',
        paragraphGap: 4,
        lineGap: 2
    });
    const headingHeight = 22 + (subtitle ? 14 : 0);
    const neededHeight = headingHeight + bodyHeight + 16;

    if (doc.y + neededHeight > bottomLimit - 24) {
        doc.addPage();
    }

    const startY = doc.y;

    doc.save();
    doc.roundedRect(x, startY, width, 18, 10).fillAndStroke(PDF_THEME.soft, PDF_THEME.border);
    doc.rect(x, startY, 5, 18).fill(accentColor);
    doc.restore();

    doc.fillColor(PDF_THEME.text).font('Helvetica-Bold').fontSize(10.5)
        .text(safeText(title, ''), x + 14, startY + 4, { width: width - 28 });

    if (subtitle) {
        doc.fillColor(PDF_THEME.muted).font('Helvetica').fontSize(8.5)
            .text(subtitle, x + 14, startY + 18, { width: width - 28 });
    }

    doc.fillColor(PDF_THEME.muted).font('Helvetica').fontSize(9.5)
        .text(body, x + 14, doc.y + 10, {
            width: width - 28,
            align: 'justify',
            paragraphGap: 4,
            lineGap: 2
        });
}

function drawFooter(doc, leftText, rightText = '') {
    const { left, right, bottom } = doc.page.margins;
    const width = getContentWidth(doc);
    const y = doc.page.height - bottom - 28;

    doc.save();
    doc.strokeColor(PDF_THEME.border).lineWidth(1)
        .moveTo(left, y - 8)
        .lineTo(left + width, y - 8)
        .stroke();
    doc.restore();

    doc.fillColor(PDF_THEME.muted).font('Helvetica').fontSize(8.5)
        .text(safeText(leftText, ''), left, y, { width: width * 0.7 });

    if (rightText) {
        doc.fillColor(PDF_THEME.muted).font('Helvetica').fontSize(8.5)
            .text(rightText, left + width * 0.7, y, {
                width: width * 0.3,
                align: 'right'
            });
    }
}

module.exports = {
    PDF_THEME,
    safeText,
    formatDate,
    formatMoney,
    getContentWidth,
    ensureSpace,
    drawHeader,
    drawSectionHeading,
    drawInfoCard,
    drawKeyValueGrid,
    drawTableHeader,
    drawTableRow,
    drawSummaryBox,
    drawCallout,
    drawFlowTextSection,
    drawFooter
};
