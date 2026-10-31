export function isEmail(value = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

// Bangladeshi mobile number: 01[3-9]XXXXXXXX, optionally with +88 / 88.
export function isBdPhone(value = '') {
  return /^(?:\+?88)?01[3-9]\d{8}$/.test(value.replace(/[\s-]/g, ''));
}
