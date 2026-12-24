const express = require('express');
const { all } = require('../db');
const { getSiteUrl } = require('../config');
const { esc } = require('../utils/helpers');

const router = express.Router();

// robots.txt — explicitly allow all bots (Googlebot, Bingbot, etc.)
router.get('/robots.txt', (req, res) => {
  const siteUrl = getSiteUrl(req);
  const content = [
    '# MK Horology — Search Engine Crawler Directives',
    '# Allowing all search engine bots to index our storefront and journal',
    'User-agent: *',
    'Allow: /',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Bingbot',
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    `Host: ${siteUrl}`,
  ].join('\n');

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(content);
});

// Dynamic XML Sitemap covering static pages, categories, products, and SEO blogs
router.get('/sitemap.xml', (req, res) => {
  const siteUrl = getSiteUrl(req);
  const today = new Date().toISOString().slice(0, 10);

  const staticPages = [
    { path: '/', priority: '1.0', changefreq: 'daily', lastmod: today },
    { path: '/watches', priority: '0.9', changefreq: 'daily', lastmod: today },
    { path: '/blog', priority: '0.9', changefreq: 'weekly', lastmod: today },
    { path: '/about', priority: '0.7', changefreq: 'monthly', lastmod: today },
    { path: '/contact', priority: '0.7', changefreq: 'monthly', lastmod: today },
    { path: '/privacy-policy', priority: '0.4', changefreq: 'yearly', lastmod: today },
    { path: '/terms-and-conditions', priority: '0.4', changefreq: 'yearly', lastmod: today },
    { path: '/cookie-policy', priority: '0.4', changefreq: 'yearly', lastmod: today },
    { path: '/gdpr', priority: '0.4', changefreq: 'yearly', lastmod: today },
  ];

  const products = all('SELECT slug, updated_at, created_at FROM products ORDER BY id ASC');
  const blogs = all('SELECT slug, updated_at, published_at FROM blogs ORDER BY published_at DESC');

  const urls = [
    ...staticPages.map(
      (p) => `  <url>
    <loc>${esc(siteUrl + p.path)}</loc>
    <lastmod>${esc(p.lastmod)}</lastmod>
    <changefreq>${esc(p.changefreq)}</changefreq>
    <priority>${esc(p.priority)}</priority>
  </url>`
    ),
    ...products.map(
      (p) => `  <url>
    <loc>${esc(`${siteUrl}/watches/${p.slug}`)}</loc>
    <lastmod>${esc(String(p.updated_at || p.created_at || today).slice(0, 10))}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>`
    ),
    ...blogs.map(
      (b) => `  <url>
    <loc>${esc(`${siteUrl}/blog/${b.slug}`)}</loc>
    <lastmod>${esc(String(b.updated_at || b.published_at || today).slice(0, 10))}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=1800');
  res.send(xml);
});

module.exports = router;
