require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const { initDb } = require('./db');
const { attachUser } = require('./middleware/auth');
const apiRoutes = require('./routes/api');
const seoRoutes = require('./routes/seo');
const pageRoutes = require('./routes/pages');
const { renderLayout } = require('./views/layout');

async function createApp() {
  await initDb();

  const app = express();
  app.set('trust proxy', 1);

  // Security headers (relaxed CSP so Tailwind CDN & Google Fonts work smoothly)
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );
  app.use(compression());
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());

  // Static assets with smart caching
  const publicDir = path.join(__dirname, '..', 'public');
  app.use(
    express.static(publicDir, {
      maxAge: '7d',
      etag: true,
    })
  );

  // Attach authenticated user to every request
  app.use(attachUser);

  // SEO endpoints (robots.txt & dynamic sitemap.xml)
  app.use('/', seoRoutes);

  // API endpoints
  app.use('/api', apiRoutes);

  // Server-rendered SEO-rich HTML pages
  app.use('/', pageRoutes);

  // 404 fallback
  app.use((req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API endpoint not found.' });
    }
    res.status(404).send(
      renderLayout({
        req,
        seo: { title: 'Page Not Found (404) | MK Horology', noindex: true },
        content: `
          <section class="max-w-2xl mx-auto px-4 py-28 text-center">
            <p class="font-crest text-6xl text-gold-gradient">404</p>
            <h1 class="font-display text-4xl text-ivory mt-4">Page Not Found</h1>
            <p class="text-sm text-pewter mt-3">The page you requested has moved or no longer exists in the MK Horology archive.</p>
            <div class="flex justify-center gap-3 mt-8">
              <a href="/" class="btn-gold">Return Home</a>
              <a href="/watches" class="btn-outline-gold">Explore Watches</a>
            </div>
          </section>`,
      })
    );
  });

  // Error handler
  app.use((err, req, res, _next) => {
    console.error('Unhandled server error:', err);
    if (req.path.startsWith('/api/')) {
      return res.status(500).json({ error: 'Internal server error.' });
    }
    res.status(500).send('Something went wrong. Please try again.');
  });

  return app;
}

module.exports = { createApp };
