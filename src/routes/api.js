const express = require('express');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const { all, get, run, transaction } = require('../db');
const { BRAND, COUPONS } = require('../config');
const {
  signToken,
  setAuthCookie,
  clearAuthCookie,
  requireAuth,
  requireAdmin,
} = require('../middleware/auth');
const {
  slugify,
  safeJsonParse,
  calculateTotals,
  isValidEmail,
  generateOrderNumber,
  sanitizeUser,
} = require('../utils/helpers');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});

function hydrateProduct(row) {
  if (!row) return null;
  return {
    ...row,
    featured: Boolean(row.featured),
    gallery: safeJsonParse(row.gallery_json, [row.image]),
    highlights: safeJsonParse(row.highlights_json, []),
  };
}

function hydrateBlog(row) {
  if (!row) return null;
  return {
    ...row,
    featured: Boolean(row.featured),
    faqs: safeJsonParse(row.faq_json, []),
    tags_list: String(row.tags || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
  };
}

function getHydratedCartForUser(userId) {
  const rows = all(
    `SELECT c.id AS cart_item_id, c.product_id, c.quantity,
            p.sku, p.slug, p.name, p.subtitle, p.category, p.price, p.compare_price, p.stock, p.image
     FROM cart_items c
     JOIN products p ON p.id = c.product_id
     WHERE c.user_id = ?
     ORDER BY c.created_at DESC`,
    [userId]
  );
  const items = rows.map((r) => ({
    ...r,
    quantity: Math.min(Number(r.quantity), Math.max(1, Number(r.stock || 1))),
    line_total: Math.round(Number(r.price) * Math.min(Number(r.quantity), Math.max(1, Number(r.stock || 1))) * 100) / 100,
  }));
  const subtotal = items.reduce((sum, i) => sum + i.line_total, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  return { items, count, ...calculateTotals(subtotal, 'standard', '') };
}

function getHydratedWishlistForUser(userId) {
  return all(
    `SELECT w.id AS wishlist_id, w.product_id, p.*
     FROM wishlist_items w
     JOIN products p ON p.id = w.product_id
     WHERE w.user_id = ?
     ORDER BY w.created_at DESC`,
    [userId]
  ).map(hydrateProduct);
}

// ---------- Health ----------
router.get('/health', (req, res) => {
  res.json({ ok: true, brand: BRAND.fullName, timestamp: new Date().toISOString() });
});

// ---------- Auth & Profile ----------
router.get('/auth/me', (req, res) => {
  if (!req.user) {
    return res.json({ user: null, cartCount: 0, wishlistIds: [] });
  }
  const cartCountRow = get('SELECT COALESCE(SUM(quantity), 0) AS cnt FROM cart_items WHERE user_id = ?', [req.user.id]);
  const wishRows = all('SELECT product_id FROM wishlist_items WHERE user_id = ?', [req.user.id]);
  res.json({
    user: req.user,
    cartCount: Number(cartCountRow ? cartCountRow.cnt : 0),
    wishlistIds: wishRows.map((w) => Number(w.product_id)),
  });
});

router.post('/auth/register', authLimiter, (req, res) => {
  const { name, email, contact, address, password, guestCart, guestWishlist } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanContact = String(contact || '').trim();
  const cleanAddress = String(address || '').trim();
  const cleanPassword = String(password || '');

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }
  if (!isValidEmail(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (cleanContact.length < 7) {
    return res.status(400).json({ error: 'Please enter a valid contact phone number.' });
  }
  if (cleanAddress.length < 6) {
    return res.status(400).json({ error: 'Please enter your complete shipping address.' });
  }
  if (cleanPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  const existing = get('SELECT id FROM users WHERE email = ?', [cleanEmail]);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
  }

  const hash = bcrypt.hashSync(cleanPassword, 10);
  const result = run(
    `INSERT INTO users (name, email, contact, address, password_hash, role)
     VALUES (?, ?, ?, ?, ?, 'user')`,
    [cleanName, cleanEmail, cleanContact, cleanAddress, hash]
  );

  const user = sanitizeUser(get('SELECT * FROM users WHERE id = ?', [result.lastInsertRowid]));

  // Sync guest cart/wishlist if provided
  if (Array.isArray(guestCart)) {
    for (const item of guestCart) {
      const pid = Number(item.productId || item.product_id);
      const qty = Math.max(1, Math.min(20, Number(item.quantity || 1)));
      if (!pid) continue;
      const p = get('SELECT id, stock FROM products WHERE id = ?', [pid]);
      if (!p || p.stock <= 0) continue;
      run(
        `INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)
         ON CONFLICT(user_id, product_id) DO UPDATE SET quantity = MIN(excluded.quantity + cart_items.quantity, ?)`,
        [user.id, pid, Math.min(qty, p.stock), p.stock]
      );
    }
  }
  if (Array.isArray(guestWishlist)) {
    for (const pidRaw of guestWishlist) {
      const pid = Number(pidRaw);
      if (!pid) continue;
      const p = get('SELECT id FROM products WHERE id = ?', [pid]);
      if (!p) continue;
      run('INSERT OR IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)', [user.id, pid]);
    }
  }

  const token = signToken(user);
  setAuthCookie(res, token);
  res.status(201).json({ user, message: 'Welcome to MK Horology. Your account is ready.' });
});

router.post('/auth/login', authLimiter, (req, res) => {
  const { email, password, guestCart, guestWishlist } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPassword = String(password || '');

  if (!cleanEmail || !cleanPassword) {
    return res.status(400).json({ error: 'Please provide both email and password.' });
  }

  const row = get('SELECT * FROM users WHERE email = ?', [cleanEmail]);
  if (!row || !bcrypt.compareSync(cleanPassword, row.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const user = sanitizeUser(row);

  // Merge guest items seamlessly
  if (Array.isArray(guestCart)) {
    for (const item of guestCart) {
      const pid = Number(item.productId || item.product_id);
      const qty = Math.max(1, Math.min(20, Number(item.quantity || 1)));
      if (!pid) continue;
      const p = get('SELECT id, stock FROM products WHERE id = ?', [pid]);
      if (!p || p.stock <= 0) continue;
      run(
        `INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)
         ON CONFLICT(user_id, product_id) DO UPDATE SET quantity = MIN(excluded.quantity + cart_items.quantity, ?)`,
        [user.id, pid, Math.min(qty, p.stock), p.stock]
      );
    }
  }
  if (Array.isArray(guestWishlist)) {
    for (const pidRaw of guestWishlist) {
      const pid = Number(pidRaw);
      if (!pid) continue;
      const p = get('SELECT id FROM products WHERE id = ?', [pid]);
      if (!p) continue;
      run('INSERT OR IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)', [user.id, pid]);
    }
  }

  const token = signToken(user);
  setAuthCookie(res, token);
  res.json({ user, message: `Welcome back, ${user.name}.` });
});

router.post('/auth/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true, message: 'Signed out successfully.' });
});

router.put('/auth/profile', requireAuth, (req, res) => {
  const { name, contact, address } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanContact = String(contact || '').trim();
  const cleanAddress = String(address || '').trim();

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  }
  if (cleanContact.length < 7) {
    return res.status(400).json({ error: 'Please provide a valid contact number.' });
  }
  if (cleanAddress.length < 5) {
    return res.status(400).json({ error: 'Please provide a valid address.' });
  }

  run(
    `UPDATE users SET name = ?, contact = ?, address = ?, updated_at = datetime('now') WHERE id = ?`,
    [cleanName, cleanContact, cleanAddress, req.user.id]
  );
  const updated = sanitizeUser(get('SELECT * FROM users WHERE id = ?', [req.user.id]));
  res.json({ user: updated, message: 'Profile updated successfully.' });
});

router.put('/auth/password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Both current and new password are required.' });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }

  const row = get('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
  if (!row || !bcrypt.compareSync(String(currentPassword), row.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  const newHash = bcrypt.hashSync(String(newPassword), 10);
  run(`UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`, [newHash, req.user.id]);
  res.json({ ok: true, message: 'Password updated securely.' });
});

// GDPR Article 20 — Data Portability Export
router.get('/auth/export-data', requireAuth, (req, res) => {
  const user = sanitizeUser(get('SELECT * FROM users WHERE id = ?', [req.user.id]));
  const orders = all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]).map((o) => ({
    ...o,
    items: all('SELECT * FROM order_items WHERE order_id = ?', [o.id]),
  }));
  const wishlist = getHydratedWishlistForUser(req.user.id).map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
    price: p.price,
  }));
  const reviews = all('SELECT product_id, rating, title, comment, created_at FROM reviews WHERE user_id = ?', [req.user.id]);
  const consents = all('SELECT necessary, preferences, analytics, marketing, policy_version, created_at FROM cookie_consents WHERE user_id = ?', [req.user.id]);

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="mk-horology-my-data.json"');
  res.send(
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        brand: BRAND.fullName,
        gdprBasis: 'Article 20 — Right to Data Portability',
        profile: user,
        orders,
        wishlist,
        reviews,
        cookieConsents: consents,
      },
      null,
      2
    )
  );
});

// GDPR Article 17 — Right to Erasure
router.delete('/auth/delete-account', requireAuth, (req, res) => {
  if (req.user.role === 'admin') {
    return res.status(400).json({ error: 'Administrator accounts cannot be self-deleted.' });
  }
  const { password } = req.body || {};
  const row = get('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
  if (!row || !password || !bcrypt.compareSync(String(password), row.password_hash)) {
    return res.status(400).json({ error: 'Please confirm your current password to erase your account.' });
  }

  transaction(() => {
    run('UPDATE orders SET user_id = NULL, customer_name = "Erased User", customer_email = "erased@gdpr.local", customer_contact = "REDACTED", shipping_address = "REDACTED" WHERE user_id = ?', [req.user.id], { persist: false });
    run('DELETE FROM cart_items WHERE user_id = ?', [req.user.id], { persist: false });
    run('DELETE FROM wishlist_items WHERE user_id = ?', [req.user.id], { persist: false });
    run('DELETE FROM users WHERE id = ?', [req.user.id], { persist: false });
  });

  clearAuthCookie(res);
  res.json({ ok: true, message: 'Your account and personal data have been permanently erased.' });
});

// ---------- Products ----------
router.get('/products', (req, res) => {
  const { q, category, collection, movement, strap, minPrice, maxPrice, inStock, featured, sort } = req.query;
  const where = [];
  const params = [];

  if (q && String(q).trim()) {
    const like = `%${String(q).trim().toLowerCase()}%`;
    where.push(
      '(LOWER(name) LIKE ? OR LOWER(subtitle) LIKE ? OR LOWER(category) LIKE ? OR LOWER(collection) LIKE ? OR LOWER(movement) LIKE ? OR LOWER(description) LIKE ? OR LOWER(sku) LIKE ?)'
    );
    params.push(like, like, like, like, like, like, like);
  }
  if (category && category !== 'All') {
    where.push('LOWER(category) = LOWER(?)');
    params.push(String(category).trim());
  }
  if (collection && collection !== 'All') {
    where.push('LOWER(collection) = LOWER(?)');
    params.push(String(collection).trim());
  }
  if (movement && movement !== 'All') {
    where.push('LOWER(movement) = LOWER(?)');
    params.push(String(movement).trim());
  }
  if (strap && strap !== 'All') {
    where.push('LOWER(strap_material) LIKE LOWER(?)');
    params.push(`%${String(strap).trim()}%`);
  }
  if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    where.push('price >= ?');
    params.push(Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    where.push('price <= ?');
    params.push(Number(maxPrice));
  }
  if (inStock === 'true' || inStock === '1') {
    where.push('stock > 0');
  }
  if (featured === 'true' || featured === '1') {
    where.push('featured = 1');
  }

  let orderBy = 'featured DESC, id ASC';
  switch (sort) {
    case 'price_asc':
      orderBy = 'price ASC';
      break;
    case 'price_desc':
      orderBy = 'price DESC';
      break;
    case 'newest':
      orderBy = 'created_at DESC, id DESC';
      break;
    case 'rating':
      orderBy = 'rating DESC, review_count DESC';
      break;
    default:
      orderBy = 'featured DESC, rating DESC, id ASC';
  }

  const sql = `SELECT * FROM products ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${orderBy}`;
  const products = all(sql, params).map(hydrateProduct);

  const allRows = all('SELECT category, collection, movement, strap_material, price FROM products');
  const facets = {
    categories: [...new Set(allRows.map((r) => r.category))].sort(),
    collections: [...new Set(allRows.map((r) => r.collection))].sort(),
    movements: [...new Set(allRows.map((r) => r.movement))].sort(),
    straps: [...new Set(allRows.map((r) => r.strap_material))].sort(),
    minPrice: allRows.length ? Math.min(...allRows.map((r) => Number(r.price))) : 0,
    maxPrice: allRows.length ? Math.max(...allRows.map((r) => Number(r.price))) : 5000,
  };

  res.json({ products, total: products.length, facets });
});

router.get('/products/:slug', (req, res) => {
  const product = hydrateProduct(get('SELECT * FROM products WHERE slug = ?', [req.params.slug]));
  if (!product) {
    return res.status(404).json({ error: 'Timepiece not found.' });
  }
  const reviews = all('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC', [product.id]);
  const related = all(
    'SELECT * FROM products WHERE id != ? ORDER BY (CASE WHEN category = ? THEN 0 ELSE 1 END), rating DESC LIMIT 3',
    [product.id, product.category]
  ).map(hydrateProduct);

  res.json({ product, reviews, related });
});

router.post('/products/:slug/reviews', requireAuth, (req, res) => {
  const product = get('SELECT id FROM products WHERE slug = ?', [req.params.slug]);
  if (!product) {
    return res.status(404).json({ error: 'Timepiece not found.' });
  }
  const rating = Number(req.body.rating);
  const title = String(req.body.title || '').trim();
  const comment = String(req.body.comment || '').trim();

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Please select a star rating between 1 and 5.' });
  }
  if (title.length < 3) {
    return res.status(400).json({ error: 'Please provide a brief review headline.' });
  }
  if (comment.length < 10) {
    return res.status(400).json({ error: 'Please share at least 10 characters about your experience.' });
  }

  run(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified_purchase)
     VALUES (?, ?, ?, ?, ?, ?, 1)`,
    [product.id, req.user.id, req.user.name, Math.round(rating), title, comment]
  );

  const stats = get('SELECT ROUND(AVG(rating), 1) AS avg_r, COUNT(*) AS cnt FROM reviews WHERE product_id = ?', [product.id]);
  run('UPDATE products SET rating = ?, review_count = ? WHERE id = ?', [stats.avg_r || 5, stats.cnt || 1, product.id]);

  const reviews = all('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC', [product.id]);
  res.status(201).json({ reviews, rating: stats.avg_r, reviewCount: stats.cnt, message: 'Thank you for your review.' });
});

// ---------- Cart & Coupon Quote ----------
router.post('/cart/quote', (req, res) => {
  const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
  const shippingMethod = req.body.shippingMethod === 'express' ? 'express' : 'standard';
  const couponCode = String(req.body.couponCode || '').trim();

  const items = [];
  for (const r of rawItems) {
    const pid = Number(r.productId || r.product_id);
    const qty = Math.max(1, Math.min(20, Number(r.quantity || 1)));
    const p = get('SELECT id, sku, slug, name, subtitle, category, price, compare_price, stock, image FROM products WHERE id = ?', [pid]);
    if (!p) continue;
    const clampedQty = Math.min(qty, Math.max(1, Number(p.stock || 1)));
    items.push({
      product_id: p.id,
      sku: p.sku,
      slug: p.slug,
      name: p.name,
      subtitle: p.subtitle,
      category: p.category,
      price: Number(p.price),
      compare_price: p.compare_price,
      stock: Number(p.stock),
      image: p.image,
      quantity: clampedQty,
      line_total: Math.round(Number(p.price) * clampedQty * 100) / 100,
    });
  }

  const subtotal = items.reduce((sum, i) => sum + i.line_total, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  res.json({ items, count, ...calculateTotals(subtotal, shippingMethod, couponCode) });
});

router.get('/cart', requireAuth, (req, res) => {
  res.json(getHydratedCartForUser(req.user.id));
});

router.post('/cart', requireAuth, (req, res) => {
  const productId = Number(req.body.productId || req.body.product_id);
  const quantity = Math.max(1, Math.min(20, Number(req.body.quantity || 1)));
  const product = get('SELECT id, stock, name FROM products WHERE id = ?', [productId]);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  if (Number(product.stock) <= 0) {
    return res.status(400).json({ error: 'This timepiece is currently out of stock.' });
  }

  const existing = get('SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ?', [req.user.id, productId]);
  const newQty = Math.min(Number(product.stock), (existing ? Number(existing.quantity) : 0) + quantity);

  if (existing) {
    run('UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?', [newQty, req.user.id, productId]);
  } else {
    run('INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)', [req.user.id, productId, newQty]);
  }

  res.json({ ...getHydratedCartForUser(req.user.id), message: `Added ${product.name} to your bag.` });
});

router.put('/cart/:productId', requireAuth, (req, res) => {
  const productId = Number(req.params.productId);
  const quantity = Number(req.body.quantity);
  if (quantity <= 0) {
    run('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [req.user.id, productId]);
  } else {
    const product = get('SELECT stock FROM products WHERE id = ?', [productId]);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    const clamped = Math.min(Math.max(1, Math.round(quantity)), Math.max(1, Number(product.stock)));
    run('UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?', [clamped, req.user.id, productId]);
  }
  res.json(getHydratedCartForUser(req.user.id));
});

router.delete('/cart/:productId', requireAuth, (req, res) => {
  run('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [req.user.id, Number(req.params.productId)]);
  res.json(getHydratedCartForUser(req.user.id));
});

router.delete('/cart', requireAuth, (req, res) => {
  run('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
  res.json(getHydratedCartForUser(req.user.id));
});

router.post('/coupons/validate', (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  const subtotal = Number(req.body.subtotal || 0);
  const result = calculateTotals(subtotal, 'standard', code);
  if (result.couponError) {
    return res.status(400).json({ error: result.couponError, available: Object.keys(COUPONS) });
  }
  res.json({
    ok: true,
    code: result.appliedCoupon,
    label: result.couponLabel,
    discount: result.discount,
  });
});

// ---------- Wishlist ----------
router.get('/wishlist', requireAuth, (req, res) => {
  res.json({ items: getHydratedWishlistForUser(req.user.id) });
});

router.post('/wishlist/toggle', requireAuth, (req, res) => {
  const productId = Number(req.body.productId || req.body.product_id);
  const product = get('SELECT id, name FROM products WHERE id = ?', [productId]);
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  const existing = get('SELECT id FROM wishlist_items WHERE user_id = ? AND product_id = ?', [req.user.id, productId]);
  let saved = false;
  if (existing) {
    run('DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?', [req.user.id, productId]);
    saved = false;
  } else {
    run('INSERT INTO wishlist_items (user_id, product_id) VALUES (?, ?)', [req.user.id, productId]);
    saved = true;
  }

  const items = getHydratedWishlistForUser(req.user.id);
  res.json({
    saved,
    items,
    wishlistIds: items.map((i) => i.id),
    message: saved ? `Saved ${product.name} to wishlist.` : `Removed ${product.name} from wishlist.`,
  });
});

// ---------- Orders & Checkout ----------
router.post('/orders', (req, res) => {
  const {
    customerName,
    customerEmail,
    customerContact,
    shippingAddress,
    shippingMethod = 'standard',
    paymentMethod = 'card',
    couponCode = '',
    notes = '',
    items: bodyItems,
  } = req.body || {};

  const cleanName = String(customerName || (req.user ? req.user.name : '')).trim();
  const cleanEmail = String(customerEmail || (req.user ? req.user.email : '')).trim().toLowerCase();
  const cleanContact = String(customerContact || (req.user ? req.user.contact : '')).trim();
  const cleanAddress = String(shippingAddress || (req.user ? req.user.address : '')).trim();

  if (cleanName.length < 2) return res.status(400).json({ error: 'Recipient full name is required.' });
  if (!isValidEmail(cleanEmail)) return res.status(400).json({ error: 'A valid email address is required.' });
  if (cleanContact.length < 7) return res.status(400).json({ error: 'A valid contact phone number is required.' });
  if (cleanAddress.length < 8) return res.status(400).json({ error: 'Please provide your complete shipping address.' });

  const allowedPayments = ['card', 'upi', 'cod'];
  const safePayment = allowedPayments.includes(paymentMethod) ? paymentMethod : 'card';
  const safeShipping = shippingMethod === 'express' ? 'express' : 'standard';

  // Source items from SQLite cart if user is logged in and no override items provided
  let sourceItems = [];
  if (req.user) {
    sourceItems = all('SELECT product_id, quantity FROM cart_items WHERE user_id = ?', [req.user.id]);
  }
  if ((!sourceItems || sourceItems.length === 0) && Array.isArray(bodyItems) && bodyItems.length > 0) {
    sourceItems = bodyItems.map((i) => ({
      product_id: Number(i.productId || i.product_id),
      quantity: Math.max(1, Math.min(20, Number(i.quantity || 1))),
    }));
  }

  if (!sourceItems || sourceItems.length === 0) {
    return res.status(400).json({ error: 'Your shopping bag is empty.' });
  }

  try {
    const order = transaction(() => {
      const hydrated = [];
      let subtotal = 0;

      for (const si of sourceItems) {
        const prod = get('SELECT * FROM products WHERE id = ?', [si.product_id]);
        if (!prod) throw new Error('One or more products in your bag are no longer available.');
        if (Number(prod.stock) < si.quantity) {
          throw new Error(`Insufficient stock for ${prod.name}. Only ${prod.stock} left.`);
        }
        const lineTotal = Math.round(Number(prod.price) * si.quantity * 100) / 100;
        subtotal += lineTotal;
        hydrated.push({ prod, quantity: si.quantity, lineTotal });
      }

      const totals = calculateTotals(subtotal, safeShipping, couponCode);
      const orderNumber = generateOrderNumber();
      const paymentStatus = safePayment === 'cod' ? 'Pending on Delivery' : 'Paid (Demo)';

      const ins = run(
        `INSERT INTO orders (
          order_number, user_id, customer_name, customer_email, customer_contact,
          shipping_address, shipping_method, payment_method, payment_status, status,
          coupon_code, subtotal, discount, shipping_fee, tax, total, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderNumber,
          req.user ? req.user.id : null,
          cleanName,
          cleanEmail,
          cleanContact,
          cleanAddress,
          safeShipping,
          safePayment,
          paymentStatus,
          totals.appliedCoupon,
          totals.subtotal,
          totals.discount,
          totals.shippingFee,
          totals.tax,
          totals.total,
          String(notes || '').trim(),
        ],
        { persist: false }
      );

      for (const h of hydrated) {
        run(
          `INSERT INTO order_items (
            order_id, product_id, product_name, product_slug, product_image, product_sku, unit_price, quantity, line_total
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [ins.lastInsertRowid, h.prod.id, h.prod.name, h.prod.slug, h.prod.image, h.prod.sku, h.prod.price, h.quantity, h.lineTotal],
          { persist: false }
        );
        run('UPDATE products SET stock = MAX(0, stock - ?), updated_at = datetime("now") WHERE id = ?', [h.quantity, h.prod.id], { persist: false });
      }

      if (req.user) {
        run('DELETE FROM cart_items WHERE user_id = ?', [req.user.id], { persist: false });
      }

      const created = get('SELECT * FROM orders WHERE id = ?', [ins.lastInsertRowid]);
      created.items = all('SELECT * FROM order_items WHERE order_id = ?', [created.id]);
      return created;
    });

    res.status(201).json({ order, message: `Order ${order.order_number} placed successfully.` });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Unable to process order.' });
  }
});

router.get('/orders/my', requireAuth, (req, res) => {
  const orders = all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]).map((o) => ({
    ...o,
    items: all('SELECT * FROM order_items WHERE order_id = ?', [o.id]),
  }));
  res.json({ orders });
});

router.get('/orders/:orderNumber', (req, res) => {
  const order = get('SELECT * FROM orders WHERE order_number = ?', [req.params.orderNumber]);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const emailQuery = String(req.query.email || '').trim().toLowerCase();
  const isOwner = req.user && order.user_id === req.user.id;
  const isAdmin = req.user && req.user.role === 'admin';
  const emailMatches = emailQuery && emailQuery === String(order.customer_email || '').toLowerCase();

  if (!isOwner && !isAdmin && !emailMatches) {
    return res.status(403).json({ error: 'Unauthorized to view this order receipt.' });
  }

  order.items = all('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
  res.json({ order });
});

router.post('/orders/:orderNumber/cancel', requireAuth, (req, res) => {
  const order = get('SELECT * FROM orders WHERE order_number = ?', [req.params.orderNumber]);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (order.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized.' });
  }
  if (order.status !== 'Pending' && order.status !== 'Confirmed') {
    return res.status(400).json({ error: 'Only Pending or Confirmed orders can be cancelled.' });
  }

  transaction(() => {
    const items = all('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [order.id]);
    for (const it of items) {
      if (it.product_id) {
        run('UPDATE products SET stock = stock + ? WHERE id = ?', [it.quantity, it.product_id], { persist: false });
      }
    }
    run(`UPDATE orders SET status = 'Cancelled', updated_at = datetime('now') WHERE id = ?`, [order.id], { persist: false });
  });

  res.json({ ok: true, message: `Order ${order.order_number} has been cancelled.` });
});

// ---------- Blogs, Newsletter, Contact, Cookie Consent ----------
router.get('/blogs', (req, res) => {
  const { category, q } = req.query;
  const where = [];
  const params = [];
  if (category && category !== 'All') {
    where.push('LOWER(category) = LOWER(?)');
    params.push(String(category).trim());
  }
  if (q && String(q).trim()) {
    const like = `%${String(q).trim().toLowerCase()}%`;
    where.push('(LOWER(title) LIKE ? OR LOWER(excerpt) LIKE ? OR LOWER(tags) LIKE ?)');
    params.push(like, like, like);
  }
  const blogs = all(
    `SELECT id, slug, title, excerpt, category, tags, author, author_role, read_time, image, featured, published_at, updated_at
     FROM blogs ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY published_at DESC`,
    params
  ).map(hydrateBlog);
  res.json({ blogs });
});

router.get('/blogs/:slug', (req, res) => {
  const blog = hydrateBlog(get('SELECT * FROM blogs WHERE slug = ?', [req.params.slug]));
  if (!blog) return res.status(404).json({ error: 'Article not found.' });
  const related = all(
    'SELECT id, slug, title, excerpt, category, read_time, image, published_at FROM blogs WHERE id != ? ORDER BY published_at DESC LIMIT 3',
    [blog.id]
  );
  res.json({ blog, related });
});

router.post('/newsletter', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const source = String(req.body.source || 'footer').slice(0, 40);
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const existing = get('SELECT id FROM newsletter_subscribers WHERE email = ?', [email]);
  if (existing) {
    return res.json({ ok: true, message: 'You are already subscribed to the MK Collector Dispatch.' });
  }
  run('INSERT INTO newsletter_subscribers (email, source) VALUES (?, ?)', [email, source]);
  res.status(201).json({ ok: true, message: 'Welcome to the MK Collector Dispatch.' });
});

router.post('/contact', (req, res) => {
  const { name, email, subject, message } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanSubject = String(subject || '').trim();
  const cleanMessage = String(message || '').trim();

  if (cleanName.length < 2) return res.status(400).json({ error: 'Please enter your name.' });
  if (!isValidEmail(cleanEmail)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (cleanSubject.length < 3) return res.status(400).json({ error: 'Please enter a subject.' });
  if (cleanMessage.length < 10) return res.status(400).json({ error: 'Please enter a detailed message (at least 10 characters).' });

  run(
    'INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
    [cleanName, cleanEmail, cleanSubject, cleanMessage]
  );
  res.status(201).json({ ok: true, message: 'Thank you. Our Geneva concierge will reply within 24 hours.' });
});

router.post('/consent', (req, res) => {
  const { consentId, preferences, analytics, marketing } = req.body || {};
  const safeId = String(consentId || `mkc-${Date.now()}`).slice(0, 80);
  run(
    `INSERT INTO cookie_consents (consent_id, user_id, necessary, preferences, analytics, marketing, policy_version, user_agent)
     VALUES (?, ?, 1, ?, ?, ?, ?, ?)`,
    [
      safeId,
      req.user ? req.user.id : null,
      preferences ? 1 : 0,
      analytics ? 1 : 0,
      marketing ? 1 : 0,
      BRAND.policyVersion,
      String(req.headers['user-agent'] || '').slice(0, 240),
    ]
  );
  res.cookie(
    'mk_cookie_consent',
    JSON.stringify({
      id: safeId,
      necessary: true,
      preferences: Boolean(preferences),
      analytics: Boolean(analytics),
      marketing: Boolean(marketing),
      version: BRAND.policyVersion,
      updatedAt: new Date().toISOString(),
    }),
    { maxAge: 365 * 24 * 60 * 60 * 1000, sameSite: 'lax', path: '/' }
  );
  res.json({ ok: true, consentId: safeId, version: BRAND.policyVersion });
});

// ---------- Admin Routes ----------
router.get('/admin/dashboard', requireAuth, requireAdmin, (req, res) => {
  const revenueRow = get(`SELECT COALESCE(SUM(total), 0) AS rev FROM orders WHERE status != 'Cancelled'`);
  const totalOrdersRow = get('SELECT COUNT(*) AS cnt FROM orders');
  const pendingOrdersRow = get(`SELECT COUNT(*) AS cnt FROM orders WHERE status IN ('Pending', 'Confirmed', 'Processing')`);
  const usersRow = get('SELECT COUNT(*) AS cnt FROM users');
  const productsRow = get('SELECT COUNT(*) AS cnt FROM products');
  const lowStockRow = get('SELECT COUNT(*) AS cnt FROM products WHERE stock <= 8');
  const subsRow = get('SELECT COUNT(*) AS cnt FROM newsletter_subscribers');
  const blogsRow = get('SELECT COUNT(*) AS cnt FROM blogs');
  const messagesRow = get(`SELECT COUNT(*) AS cnt FROM contact_messages WHERE status = 'New'`);

  const statusBreakdown = all('SELECT status, COUNT(*) AS count FROM orders GROUP BY status');
  const categoryRevenue = all(
    `SELECT p.category, COALESCE(SUM(oi.line_total), 0) AS revenue, COALESCE(SUM(oi.quantity), 0) AS units
     FROM products p
     LEFT JOIN order_items oi ON oi.product_id = p.id
     LEFT JOIN orders o ON o.id = oi.order_id AND o.status != 'Cancelled'
     GROUP BY p.category
     ORDER BY revenue DESC`
  );
  const recentOrders = all('SELECT * FROM orders ORDER BY created_at DESC LIMIT 6').map((o) => ({
    ...o,
    items: all('SELECT product_name, quantity, line_total FROM order_items WHERE order_id = ?', [o.id]),
  }));
  const lowStockProducts = all('SELECT id, sku, name, stock, price, image, category FROM products WHERE stock <= 10 ORDER BY stock ASC LIMIT 5');

  res.json({
    kpis: {
      revenue: Math.round(Number(revenueRow ? revenueRow.rev : 0) * 100) / 100,
      orders: Number(totalOrdersRow ? totalOrdersRow.cnt : 0),
      pendingOrders: Number(pendingOrdersRow ? pendingOrdersRow.cnt : 0),
      users: Number(usersRow ? usersRow.cnt : 0),
      products: Number(productsRow ? productsRow.cnt : 0),
      lowStock: Number(lowStockRow ? lowStockRow.cnt : 0),
      subscribers: Number(subsRow ? subsRow.cnt : 0),
      blogs: Number(blogsRow ? blogsRow.cnt : 0),
      unreadMessages: Number(messagesRow ? messagesRow.cnt : 0),
    },
    statusBreakdown,
    categoryRevenue,
    recentOrders,
    lowStockProducts,
  });
});

router.get('/admin/products', requireAuth, requireAdmin, (req, res) => {
  res.json({ products: all('SELECT * FROM products ORDER BY id DESC').map(hydrateProduct) });
});

router.post('/admin/products', requireAuth, requireAdmin, (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  const sku = String(b.sku || `MK-${Date.now().toString().slice(-5)}`).trim().toUpperCase();
  const slug = slugify(b.slug || name);
  const price = Number(b.price);

  if (name.length < 3) return res.status(400).json({ error: 'Product name must be at least 3 characters.' });
  if (!price || price <= 0) return res.status(400).json({ error: 'Price must be greater than zero.' });
  if (!b.category) return res.status(400).json({ error: 'Category is required.' });

  const existingSku = get('SELECT id FROM products WHERE sku = ? OR slug = ?', [sku, slug]);
  if (existingSku) return res.status(409).json({ error: 'A timepiece with this SKU or slug already exists.' });

  const image = String(b.image || '/images/watch-aurelia-chrono.jpg').trim();
  const ins = run(
    `INSERT INTO products (
      sku, slug, name, subtitle, category, collection, movement,
      price, compare_price, stock, badge, featured, image, gallery_json, description, highlights_json,
      case_diameter, case_material, strap_material, water_resistance, crystal, power_reserve, warranty,
      meta_title, meta_description, meta_keywords
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      sku,
      slug,
      name,
      String(b.subtitle || 'Automatic · Sapphire Crystal').trim(),
      String(b.category).trim(),
      String(b.collection || 'MK Signature').trim(),
      String(b.movement || 'Automatic').trim(),
      price,
      b.compare_price ? Number(b.compare_price) : null,
      Math.max(0, Number(b.stock ?? 10)),
      String(b.badge || '').trim(),
      b.featured ? 1 : 0,
      image,
      JSON.stringify([image]),
      String(b.description || `${name} crafted by MK Horology.`).trim(),
      JSON.stringify(
        Array.isArray(b.highlights)
          ? b.highlights
          : String(b.highlights || '')
              .split('\n')
              .map((h) => h.trim())
              .filter(Boolean)
      ),
      String(b.case_diameter || '40 mm').trim(),
      String(b.case_material || '316L Stainless Steel').trim(),
      String(b.strap_material || 'Italian Leather').trim(),
      String(b.water_resistance || '100 m / 10 ATM').trim(),
      String(b.crystal || 'Anti-reflective Sapphire').trim(),
      String(b.power_reserve || '68 Hours').trim(),
      String(b.warranty || '5 Years International').trim(),
      String(b.meta_title || `${name} | MK Horology`).trim(),
      String(b.meta_description || `Shop ${name} at MK Horology.`).trim(),
      String(b.meta_keywords || `${name}, luxury watch, MK Horology`).trim(),
    ]
  );

  res.status(201).json({ product: hydrateProduct(get('SELECT * FROM products WHERE id = ?', [ins.lastInsertRowid])), message: 'Product added.' });
});

router.put('/admin/products/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = get('SELECT * FROM products WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });

  const b = req.body || {};
  const image = String(b.image || existing.image).trim();
  const highlightsVal =
    b.highlights !== undefined
      ? JSON.stringify(
          Array.isArray(b.highlights)
            ? b.highlights
            : String(b.highlights)
                .split('\n')
                .map((h) => h.trim())
                .filter(Boolean)
        )
      : existing.highlights_json;

  run(
    `UPDATE products SET
      sku = ?, slug = ?, name = ?, subtitle = ?, category = ?, collection = ?, movement = ?,
      price = ?, compare_price = ?, stock = ?, badge = ?, featured = ?, image = ?, description = ?,
      highlights_json = ?, case_diameter = ?, case_material = ?, strap_material = ?,
      water_resistance = ?, crystal = ?, power_reserve = ?, warranty = ?,
      meta_title = ?, meta_description = ?, meta_keywords = ?, updated_at = datetime('now')
     WHERE id = ?`,
    [
      String(b.sku || existing.sku).trim().toUpperCase(),
      slugify(b.slug || b.name || existing.slug),
      String(b.name || existing.name).trim(),
      String(b.subtitle ?? existing.subtitle).trim(),
      String(b.category || existing.category).trim(),
      String(b.collection || existing.collection).trim(),
      String(b.movement || existing.movement).trim(),
      Number(b.price ?? existing.price),
      b.compare_price !== '' && b.compare_price !== null && b.compare_price !== undefined ? Number(b.compare_price) : existing.compare_price,
      Math.max(0, Number(b.stock ?? existing.stock)),
      String(b.badge ?? existing.badge).trim(),
      b.featured !== undefined ? (b.featured ? 1 : 0) : existing.featured,
      image,
      String(b.description || existing.description).trim(),
      highlightsVal,
      String(b.case_diameter || existing.case_diameter).trim(),
      String(b.case_material || existing.case_material).trim(),
      String(b.strap_material || existing.strap_material).trim(),
      String(b.water_resistance || existing.water_resistance).trim(),
      String(b.crystal || existing.crystal).trim(),
      String(b.power_reserve || existing.power_reserve).trim(),
      String(b.warranty || existing.warranty).trim(),
      String(b.meta_title || existing.meta_title).trim(),
      String(b.meta_description || existing.meta_description).trim(),
      String(b.meta_keywords || existing.meta_keywords).trim(),
      id,
    ]
  );

  res.json({ product: hydrateProduct(get('SELECT * FROM products WHERE id = ?', [id])), message: 'Product updated.' });
});

router.delete('/admin/products/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = get('SELECT id, name FROM products WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });
  run('DELETE FROM products WHERE id = ?', [id]);
  res.json({ ok: true, message: `Deleted ${existing.name}.` });
});

router.get('/admin/orders', requireAuth, requireAdmin, (req, res) => {
  const { status } = req.query;
  const rows =
    status && status !== 'All'
      ? all('SELECT * FROM orders WHERE status = ? ORDER BY created_at DESC', [String(status)])
      : all('SELECT * FROM orders ORDER BY created_at DESC');
  const orders = rows.map((o) => ({
    ...o,
    items: all('SELECT * FROM order_items WHERE order_id = ?', [o.id]),
  }));
  res.json({ orders });
});

router.put('/admin/orders/:id/status', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body.status || '');
  const allowed = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid order status.' });
  }
  const existing = get('SELECT id, order_number FROM orders WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Order not found.' });

  run(`UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?`, [status, id]);
  res.json({ ok: true, status, message: `Order ${existing.order_number} marked as ${status}.` });
});

router.get('/admin/users', requireAuth, requireAdmin, (req, res) => {
  const users = all(
    `SELECT u.id, u.name, u.email, u.contact, u.address, u.role, u.created_at,
            COUNT(o.id) AS order_count,
            COALESCE(SUM(CASE WHEN o.status != 'Cancelled' THEN o.total ELSE 0 END), 0) AS total_spent
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     GROUP BY u.id
     ORDER BY u.created_at DESC`
  );
  res.json({ users });
});

router.delete('/admin/users/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const user = get('SELECT id, email, role FROM users WHERE id = ?', [id]);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  if (user.role === 'admin') return res.status(400).json({ error: 'Cannot delete an administrator account.' });
  run('DELETE FROM users WHERE id = ?', [id]);
  res.json({ ok: true, message: `Deleted user ${user.email}.` });
});

router.get('/admin/messages', requireAuth, requireAdmin, (req, res) => {
  res.json({ messages: all('SELECT * FROM contact_messages ORDER BY created_at DESC') });
});

router.put('/admin/messages/:id/status', requireAuth, requireAdmin, (req, res) => {
  run('UPDATE contact_messages SET status = ? WHERE id = ?', [String(req.body.status || 'Resolved'), Number(req.params.id)]);
  res.json({ ok: true });
});

router.get('/admin/subscribers', requireAuth, requireAdmin, (req, res) => {
  res.json({ subscribers: all('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC') });
});

router.get('/admin/consents', requireAuth, requireAdmin, (req, res) => {
  res.json({ consents: all('SELECT * FROM cookie_consents ORDER BY created_at DESC LIMIT 100') });
});

router.get('/admin/blogs', requireAuth, requireAdmin, (req, res) => {
  res.json({ blogs: all('SELECT * FROM blogs ORDER BY published_at DESC').map(hydrateBlog) });
});

router.post('/admin/blogs', requireAuth, requireAdmin, (req, res) => {
  const b = req.body || {};
  const title = String(b.title || '').trim();
  const slug = slugify(b.slug || title);
  if (title.length < 5) return res.status(400).json({ error: 'Blog title must be at least 5 characters.' });
  if (get('SELECT id FROM blogs WHERE slug = ?', [slug])) {
    return res.status(409).json({ error: 'A blog article with this slug already exists.' });
  }
  const ins = run(
    `INSERT INTO blogs (
      slug, title, excerpt, content_html, category, tags, author, author_role,
      read_time, image, featured, meta_title, meta_description, meta_keywords
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slug,
      title,
      String(b.excerpt || title).trim(),
      String(b.content_html || `<p>${b.excerpt || title}</p>`).trim(),
      String(b.category || 'Journal').trim(),
      String(b.tags || 'luxury watches,MK Horology').trim(),
      String(b.author || req.user.name).trim(),
      String(b.author_role || 'MK Editorial').trim(),
      String(b.read_time || '5 min read').trim(),
      String(b.image || '/images/hero-watch.jpg').trim(),
      b.featured ? 1 : 0,
      String(b.meta_title || `${title} | MK Horology`).trim(),
      String(b.meta_description || b.excerpt || title).trim(),
      String(b.meta_keywords || b.tags || 'luxury watches').trim(),
    ]
  );
  res.status(201).json({ blog: hydrateBlog(get('SELECT * FROM blogs WHERE id = ?', [ins.lastInsertRowid])), message: 'Article published.' });
});

router.delete('/admin/blogs/:id', requireAuth, requireAdmin, (req, res) => {
  run('DELETE FROM blogs WHERE id = ?', [Number(req.params.id)]);
  res.json({ ok: true, message: 'Blog article deleted.' });
});

module.exports = router;
