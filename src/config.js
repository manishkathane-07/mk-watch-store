const path = require('path');

const IS_VERCEL = Boolean(process.env.VERCEL);
const IS_PROD = process.env.NODE_ENV === 'production' || IS_VERCEL;

const JWT_SECRET =
  process.env.JWT_SECRET ||
  (IS_PROD ? 'mk-horology-prod-fallback-key-set-JWT_SECRET-env-2026' : 'mk-horology-dev-secret-2026');

const DB_PATH =
  process.env.DB_PATH ||
  (IS_VERCEL
    ? '/tmp/mk-watches.db'
    : path.join(__dirname, '..', 'data', 'mk-watches.db'));

const BRAND = {
  name: 'MK',
  fullName: 'MK Horology',
  tagline: 'Precision Crafted for Eternity',
  founded: '1998',
  email: 'concierge@mkhorology.in',
  phone: '+91 22 4890 1998',
  address: 'Level 2, Jio World Plaza, Bandra Kurla Complex, Mumbai 400051, Maharashtra',
  indiaBoutique: 'Ground Floor, DLF Emporio, Vasant Kunj, New Delhi 110070',
  bengaluruBoutique: 'Level 1, UB City Luxury Arcade, Vittal Mallya Road, Bengaluru 560001',
  currency: 'INR',
  currencySymbol: '₹',
  freeShippingThreshold: 25000,
  standardShippingFee: 499,
  expressShippingFee: 1499,
  taxRate: 0.18,
  policyVersion: '2026.2',
};

const COUPONS = {
  MK10: { type: 'percent', value: 10, label: '10% Off First Acquisition' },
  LUXURY15: { type: 'percent', value: 15, label: '15% Collector Privilege', minSubtotal: 125000 },
  WELCOME5000: { type: 'fixed', value: 5000, label: '₹5,000 Welcome Credit', minSubtotal: 25000 },
};

function getSiteUrl(req) {
  if (process.env.SITE_URL) {
    return process.env.SITE_URL.replace(/\/+$/, '');
  }
  if (req) {
    const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
    const host = (req.headers['x-forwarded-host'] || req.get('host') || 'localhost:3000').split(',')[0].trim();
    return `${proto}://${host}`;
  }
  return 'http://localhost:3000';
}

module.exports = {
  IS_VERCEL,
  IS_PROD,
  JWT_SECRET,
  DB_PATH,
  BRAND,
  COUPONS,
  getSiteUrl,
};
