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

  if (type === "received") {
    text = `Hola, ${name}. Tu equipo ${device} ya fue registrado en ReparaCell Cabada.\n\nFolio: ${order.folio}\nEstado: ${order.status}\n\nPuedes conservar este folio para cualquier aclaración.`;
  } else if (type === "ready") {
    text = `Hola, ${name}. Tu equipo ${device} ya está listo para entrega.\n\nFolio: ${order.folio}\nTotal: $${order.total_cost || 0}\nSaldo pendiente: $${order.remaining_balance || 0}\n\nGracias por confiar en ReparaCell Cabada.`;
  } else {
    text = `Hola, ${name}. Nos contactamos de ReparaCell Cabada en relación a tu folio ${order.folio}.`;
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
  const text = `Hola, ${name}. Gracias por tu compra en ReparaCell Cabada.\n\nFolio: ${sale.folio}\nTotal: $${sale.total || 0}\nMétodo de pago: ${sale.payment_method}\n\nConserva este folio para cualquier aclaración.`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

module.exports = {
  generateWhatsAppLink,
  generateSaleWhatsAppLink,
};
