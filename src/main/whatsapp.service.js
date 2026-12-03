const { getAppSettings } = require('./settings.service');

function generateWhatsAppLink(order, type = "received") {
  let phone = order.customer_phone || "";
  // Limpiar: dejar solo números
  phone = phone.replace(/\D/g, "");

  // Si tiene 10 dígitos (formato México clásico), anteponer 52
  if (phone.length === 10) {
    phone = "52" + phone;
  }

  if (!phone) return null;

  let text = "";
  const name = order.customer_name || "Cliente";
  const device = `${order.device_brand} ${order.device_model}`;
  const businessName = getAppSettings().business_name;

  if (type === "received") {
    text = `Hola, ${name}. Tu equipo ${device} ya fue registrado en ${businessName}.\n\nFolio: ${order.folio}\nEstado: ${order.status}\n\nPuedes conservar este folio para cualquier aclaración.`;
  } else if (type === "ready") {
    text = `Hola, ${name}. Tu equipo ${device} ya está listo para entrega.\n\nFolio: ${order.folio}\nTotal: $${order.total_cost || 0}\nSaldo pendiente: $${order.remaining_balance || 0}\n\nGracias por confiar en ${businessName}.`;
  } else {
    text = `Hola, ${name}. Nos contactamos de ${businessName} en relación a tu folio ${order.folio}.`;
  }

  const encodedText = encodeURIComponent(text);
  return `https://wa.me/${phone}?text=${encodedText}`;
}

function generateSaleWhatsAppLink(sale) {
  let phone = sale.customer_phone || "";
  phone = phone.replace(/\D/g, "");

  if (phone.length === 10) {
    phone = "52" + phone;
  }

  if (!phone) return null;

  const name = sale.customer_name || "Cliente";
  const businessName = getAppSettings().business_name;
  const text = `Hola, ${name}. Gracias por tu compra en ${businessName}.\n\nFolio: ${sale.folio}\nTotal: $${sale.total || 0}\nMétodo de pago: ${sale.payment_method}\n\nConserva este folio para cualquier aclaración.`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

function generateQuotationWhatsAppLink(quotation) {
  let phone = quotation.customer_phone || "";
  phone = phone.replace(/\D/g, "");

  if (phone.length === 10) {
    phone = "52" + phone;
  }

  if (!phone) return null;

  const name = quotation.customer_name || "Cliente";
  const device = `${quotation.device_brand || ''} ${quotation.device_model || ''}`.trim() || 'Equipo';
  const businessName = getAppSettings().business_name || 'ReparaCell Cabada';

  let text = `Hola, ${name}. Te compartimos la cotización de tu ${device} en ${businessName}:\n\n`;
  text += `📋 *Folio:* ${quotation.folio}\n`;
  if (quotation.reported_issue) {
    text += `🔧 *Falla reportada:* ${quotation.reported_issue}\n`;
  }
  if (quotation.diagnosis) {
    text += `🔍 *Servicio/Trabajo:* ${quotation.diagnosis}\n`;
  }
  if (quotation.parts_cost > 0) {
    text += `⚙️ *Refacción/Piezas:* $${quotation.parts_cost}\n`;
  }
  if (quotation.labor_cost > 0) {
    text += `🛠️ *Mano de obra:* $${quotation.labor_cost}\n`;
  }
  text += `💰 *Costo Total Estimado:* $${quotation.total_cost || 0}\n`;
  if (quotation.estimated_time) {
    text += `⏱️ *Tiempo estimado de entrega:* ${quotation.estimated_time}\n`;
  }
  text += `🛡️ *Garantía:* ${quotation.warranty_days || 30} días\n`;
  text += `📅 *Vigencia de cotización:* ${quotation.validity_days || 15} días\n\n`;
  text += `Si deseas iniciar la reparación o tienes alguna duda, con gusto te atendemos.`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

module.exports = {
  generateWhatsAppLink,
  generateSaleWhatsAppLink,
  generateQuotationWhatsAppLink,
};
