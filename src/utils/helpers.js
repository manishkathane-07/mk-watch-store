const { BRAND, COUPONS } = require('../config');

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatMoney(amount) {
  const num = Number(amount || 0);
  return `${BRAND.currencySymbol}${num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(dateStr) {
  try {
    const d = new Date(dateStr.replace(' ', 'T') + (dateStr.endsWith('Z') ? '' : 'Z'));
    if (Number.isNaN(d.getTime())) return String(dateStr).slice(0, 10);
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return String(dateStr).slice(0, 10);
  }
}

function safeJsonParse(raw, fallback = []) {
  try {
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function calculateTotals(subtotal, shippingMethod = 'standard', couponCode = '') {
  const cleanSubtotal = Math.max(0, Number(subtotal || 0));
  const code = String(couponCode || '').trim().toUpperCase();
  let discount = 0;
  let appliedCoupon = '';
  let couponLabel = '';
  let couponError = '';

  if (code) {
    const coupon = COUPONS[code];
    if (!coupon) {
      couponError = `Coupon "${code}" is not valid. Try MK10, LUXURY15, or WELCOME5000.`;
    } else if (coupon.minSubtotal && cleanSubtotal < coupon.minSubtotal) {
      couponError = `Coupon "${code}" requires a minimum subtotal of ${formatMoney(coupon.minSubtotal)}.`;
    } else {
      appliedCoupon = code;
      couponLabel = coupon.label;
      discount =
        coupon.type === 'percent'
          ? Math.round(cleanSubtotal * (coupon.value / 100) * 100) / 100
          : Math.min(cleanSubtotal, coupon.value);
    }
  }

  const discountedSubtotal = Math.max(0, cleanSubtotal - discount);
  let shippingFee = 0;
  if (cleanSubtotal > 0) {
    if (shippingMethod === 'express') {
      shippingFee = BRAND.expressShippingFee;
    } else {
      shippingFee = cleanSubtotal >= BRAND.freeShippingThreshold ? 0 : BRAND.standardShippingFee;
    }
  }

  const tax = Math.round(discountedSubtotal * BRAND.taxRate * 100) / 100;
  const total = Math.round((discountedSubtotal + shippingFee + tax) * 100) / 100;

  return {
    subtotal: Math.round(cleanSubtotal * 100) / 100,
    discount,
    appliedCoupon,
    couponLabel,
    couponError,
    shippingFee,
    tax,
    total,
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function generateOrderNumber() {
  const yr = new Date().getFullYear();
  const rnd = Math.floor(1000 + Math.random() * 9000);
  const ts = String(Date.now()).slice(-3);
  return `MK-${yr}-${rnd}${ts}`;
}

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    contact: row.contact || '',
    address: row.address || '',
    role: row.role,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

module.exports = {
  esc,
  slugify,
  formatMoney,
  formatDate,
  safeJsonParse,
  calculateTotals,
  isValidEmail,
  generateOrderNumber,
  sanitizeUser,
};
