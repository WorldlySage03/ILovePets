// Phone numbers are stored in local format (01XXXXXXXXX).
// WhatsApp and tel: links need the country code (880).
export function normalizeBdPhone(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('880')) return digits;
  if (digits.startsWith('0')) return `88${digits}`;
  return `880${digits}`;
}

export function whatsappLink(phone, message) {
  const normalized = normalizeBdPhone(phone);
  if (!normalized) return '#';
  const base = `https://wa.me/${normalized}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function telLink(phone) {
  const normalized = normalizeBdPhone(phone);
  if (!normalized) return '#';
  return `tel:+${normalized}`;
}

export function mapsLink(coords) {
  if (!coords || typeof coords.lat !== 'number' || typeof coords.lng !== 'number') return '#';
  return `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
}
