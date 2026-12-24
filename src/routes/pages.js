const express = require('express');
const { all, get } = require('../db');
const { renderHomePage, renderCatalogPage, renderProductDetailPage, renderBlogListPage, renderBlogDetailPage, renderAboutPage, renderContactPage } = require('../views/storefront');
const { renderCartPage, renderWishlistPage, renderCheckoutPage, renderAccountPage } = require('../views/account');
const { renderTermsPage, renderPrivacyPage, renderCookiePage, renderGdprPage } = require('../views/legal');
const { renderAdminPage } = require('../views/admin');
const { renderLayout } = require('../views/layout');

const router = express.Router();

// Homepage
router.get('/', (req, res) => {
  const featuredProducts = all('SELECT * FROM products WHERE featured = 1 ORDER BY id ASC LIMIT 6');
  const latestBlogs = all('SELECT id, slug, title, excerpt, category, read_time, image, published_at FROM blogs ORDER BY published_at DESC LIMIT 3');
  const productCount = Number((get('SELECT COUNT(*) AS cnt FROM products') || {}).cnt || 0);
  const blogCount = Number((get('SELECT COUNT(*) AS cnt FROM blogs') || {}).cnt || 0);
  res.send(renderHomePage(req, { featuredProducts, latestBlogs, stats: { productCount, blogCount } }));
});

// Product Catalog
router.get('/watches', (req, res) => {
  const { q = '', category = 'All', movement = 'All', maxPrice = '', sort = 'featured' } = req.query;
  const where = [];
  const params = [];

  if (String(q).trim()) {
    const like = `%${String(q).trim().toLowerCase()}%`;
    where.push('(LOWER(name) LIKE ? OR LOWER(subtitle) LIKE ? OR LOWER(category) LIKE ? OR LOWER(collection) LIKE ? OR LOWER(movement) LIKE ?)');
    params.push(like, like, like, like, like);
  }
  if (category && category !== 'All') {
    where.push('LOWER(category) = LOWER(?)');
    params.push(String(category).trim());
  }
  if (movement && movement !== 'All') {
    where.push('LOWER(movement) = LOWER(?)');
    params.push(String(movement).trim());
  }
  if (maxPrice && !Number.isNaN(Number(maxPrice))) {
    where.push('price <= ?');
    params.push(Number(maxPrice));
  }

  let orderBy = 'featured DESC, rating DESC, id ASC';
  if (sort === 'price_asc') orderBy = 'price ASC';
  if (sort === 'price_desc') orderBy = 'price DESC';
  if (sort === 'rating') orderBy = 'rating DESC, review_count DESC';
  if (sort === 'newest') orderBy = 'created_at DESC, id DESC';

  const products = all(`SELECT * FROM products ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${orderBy}`, params);
  const allRows = all('SELECT category, movement FROM products');
  const facets = {
    categories: [...new Set(allRows.map((r) => r.category))].sort(),
    movements: [...new Set(allRows.map((r) => r.movement))].sort(),
  };

  res.send(renderCatalogPage(req, { products, facets, filters: { q, category, movement, maxPrice, sort } }));
});

// Product Detail (SEO-friendly slug URL)
router.get('/watches/:slug', (req, res) => {
  const product = get('SELECT * FROM products WHERE slug = ?', [req.params.slug]);
  if (!product) {
    return res.status(404).send(
      renderLayout({
        req,
        seo: { title: 'Timepiece Not Found | MK Horology', noindex: true },
        content: `<section class="max-w-2xl mx-auto px-4 py-28 text-center"><h1 class="font-display text-5xl text-ivory">Timepiece Not Found</h1><p class="text-sm text-pewter mt-3">This reference may have been retired from the MK Vault.</p><a href="/watches" class="btn-gold mt-8">Browse Collections</a></section>`,
      })
    );
  }
  const reviews = all('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC', [product.id]);
  const related = all('SELECT * FROM products WHERE id != ? ORDER BY (CASE WHEN category = ? THEN 0 ELSE 1 END), rating DESC LIMIT 3', [product.id, product.category]);
  res.send(renderProductDetailPage(req, { product, reviews, related }));
});

// SEO Blog Listing & Article Pages
router.get('/blog', (req, res) => {
  const activeCategory = req.query.category || 'All';
  const allBlogs = all('SELECT id, slug, title, excerpt, category, read_time, image, featured, published_at FROM blogs ORDER BY published_at DESC');
  const filtered = activeCategory === 'All' ? allBlogs : allBlogs.filter((b) => b.category === activeCategory);
  res.send(renderBlogListPage(req, { blogs: filtered, activeCategory }));
});

router.get('/blog/:slug', (req, res) => {
  const blog = get('SELECT * FROM blogs WHERE slug = ?', [req.params.slug]);
  if (!blog) {
    return res.status(404).send(
      renderLayout({
        req,
        seo: { title: 'Article Not Found | MK Horology', noindex: true },
        content: `<section class="max-w-2xl mx-auto px-4 py-28 text-center"><h1 class="font-display text-5xl text-ivory">Article Not Found</h1><a href="/blog" class="btn-gold mt-8">Back to Journal</a></section>`,
      })
    );
  }
  const related = all('SELECT id, slug, title, excerpt, category, read_time, image, published_at FROM blogs WHERE id != ? ORDER BY published_at DESC LIMIT 3', [blog.id]);
  res.send(renderBlogDetailPage(req, { blog, related }));
});

// Brand Pages
router.get('/about', (req, res) => res.send(renderAboutPage(req)));
router.get('/contact', (req, res) => res.send(renderContactPage(req)));

// Commerce & User Account Pages
router.get('/cart', (req, res) => res.send(renderCartPage(req)));
router.get('/wishlist', (req, res) => res.send(renderWishlistPage(req)));
router.get('/checkout', (req, res) => res.send(renderCheckoutPage(req)));
router.get('/account', (req, res) => res.send(renderAccountPage(req)));
router.get('/login', (req, res) => res.redirect('/account'));
router.get('/register', (req, res) => res.redirect('/account'));

// Admin Dashboard
router.get('/admin', (req, res) => res.send(renderAdminPage(req)));

// Legal & GDPR Compliance Pages
router.get('/terms-and-conditions', (req, res) => res.send(renderTermsPage(req)));
router.get('/privacy-policy', (req, res) => res.send(renderPrivacyPage(req)));
router.get('/cookie-policy', (req, res) => res.send(renderCookiePage(req)));
router.get('/gdpr', (req, res) => res.send(renderGdprPage(req)));

module.exports = router;
