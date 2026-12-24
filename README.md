# MK Horology — Premium Luxury Watch Web Application

A complete, modern, responsive, SEO-engineered **MK Watch E-Commerce Web Application** built with **HTML, Tailwind CSS, JavaScript, Node.js, Express.js, and SQLite (`sql.js`)**, ready for **Vercel** deployment.

---

## Default Credentials

| Role | Email | Password | Access |
| --- | --- | --- | --- |
| **Admin** | `admin@gmail.com` | `admin@123` | Full Dashboard (`/admin`): Products, Orders, Users, SEO Blogs, Inbox, GDPR Consent Log |
| **Demo Collector** | `collector@mkhorology.in` | `demo@123` | Profile, Wishlist, Cart, Orders, Reviews, GDPR Export |

### Checkout Privilege Coupons (INR ₹)
- `MK10` — 10% off any order
- `LUXURY15` — 15% off orders above ₹1,25,000
- `WELCOME5000` — ₹5,000 off orders above ₹25,000

### Indian Storefront Localization
- **Currency**: Indian Rupee (`INR` / `₹`) with `en-IN` lakh/thousand formatting (e.g., `₹1,99,990`)
- **Tax**: 18% GST calculated transparently at checkout & in invoices
- **Shipping**: Free insured pan-India courier over `₹25,000` (`₹499` below), Express Armored Air Courier `₹1,499`
- **Boutiques**: Mumbai BKC (HQ), New Delhi (DLF Emporio), Bengaluru (UB City)
- **Compliance**: DPDP Act 2023 (India), Consumer Protection (E-Commerce) Rules 2020 & GDPR

---

## Quick Start (Local)

```bash
npm install
npm start
```

Open `http://localhost:3000` in your browser.
The SQLite database (`data/mk-watches.db`) is automatically created and seeded idempotently with:
- Admin & demo collector accounts (salted `bcryptjs` password hashes)
- 6 flagship MK luxury watches with bespoke dark-studio product photography
- 13 verified collector reviews
- 6 long-form SEO-optimized blog articles with FAQs & internal product links
- 4 sample historical orders for immediate Admin Dashboard analytics

---

## SEO & Compliance Features (Google & Bing Ready)

1. **Server-Side Meta Injection**: Unique `<title>`, `description`, `keywords`, `canonical`, `hreflang`, Open Graph, and Twitter Cards on every route.
2. **6 SEO-Optimized Blog Articles** (`/blog/:slug`):
   - How to Choose a Luxury Watch in India: The Complete 2026 Buyer’s Guide
   - Automatic vs. Quartz Watches: Movement, Precision & Value Compared
   - Essential Luxury Watch Care Tips for Indian Weather & Monsoons
   - The Complete Guide to Chronograph Watches: History & How to Use Every Subdial
   - Dive Watches & Water Resistance Ratings Explained (30m to 300m)
   - Top Luxury Watch Trends in India for 2026: From Warm Gold to Dual-Time GMTs
3. **Structured Data (Schema.org JSON-LD)**: `Organization`, `WebSite` (`SearchAction`), `ItemList`, `Product` (`Offer`, `AggregateRating`, `Review`), `BlogPosting`, `FAQPage`, and `BreadcrumbList`.
4. **Crawlability Files**:
   - Dynamic `GET /sitemap.xml` pulling live products, blogs, and static pages with `<lastmod>`.
   - `GET /robots.txt` allowing **all bots** (`User-agent: *`, `Allow: /`).
   - `manifest.webmanifest`, `browserconfig.xml` (Bing/Edge tile), and `humans.txt`.
5. **Legal & GDPR Compliance**:
   - `/terms-and-conditions`, `/privacy-policy`, `/cookie-policy`, and `/gdpr`
   - Self-service **GDPR Article 20 Data Export** (`/api/auth/export-data`) and **Article 17 Right to Erasure** (`/api/auth/delete-account`)
6. **Cookie Consent Banner & Preference Center**:
   - Granular toggles for Strictly Necessary (locked), Preferences, Analytics, and Marketing
   - Persists client choice + logs audit consent events in SQLite (`POST /api/consent`)

---

## Security Highlights

- `bcryptjs` salted password hashing
- Signed JWT stored in `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production on Vercel)
- Parameterized SQLite queries everywhere (zero SQL injection)
- `helmet` security headers & `express-rate-limit` on authentication routes
- Server-side price, stock, coupon, and order total recomputation inside SQLite transactions
- Role-based guards (`requireAuth`, `requireAdmin`)

---

## Project Structure

```text
mk-watch-store/
├── api/
│   └── index.js                # Vercel serverless Express entry point
├── data/                       # Auto-created SQLite database (mk-watches.db)
├── public/
│   ├── css/styles.css          # Luxury noir & gold design system + animations
│   ├── images/                 # Bespoke studio watch & hero photography
│   ├── js/                     # app, catalog, product, cart, wishlist, checkout, account, admin
│   ├── favicon.svg             # Custom MK monogram crest emblem
│   ├── manifest.webmanifest    # PWA manifest
│   ├── browserconfig.xml       # Bing/Edge tile config
│   └── humans.txt
├── src/
│   ├── app.js                  # Express app factory
│   ├── config.js               # Brand, coupons, DB path & env config
│   ├── db.js                   # sql.js SQLite wrapper + schema + transactions
│   ├── seed.js                 # Idempotent admin, watches, reviews, blogs & orders seed
│   ├── middleware/auth.js      # JWT cookie & RBAC middleware
│   ├── routes/
│   │   ├── api.js              # Full REST API (Auth, Products, Cart, Wishlist, Orders, GDPR, Admin)
│   │   ├── pages.js            # Server-rendered SEO page routes
│   │   └── seo.js              # robots.txt & dynamic sitemap.xml
│   ├── utils/
│   │   ├── helpers.js          # Formatting, escaping, coupon/totals calc
│   │   └── seo.js              # Meta tags & JSON-LD Schema builders
│   └── views/
│       ├── layout.js           # Shared header, MK logo, drawers, footer, cookie banner
│       ├── components.js       # Product cards, blog cards, stars, breadcrumbs
│       ├── storefront.js       # Home, Catalog, Product Detail, Blog, About, Contact
│       ├── account.js          # Cart, Wishlist, Checkout, Account/Orders
│       ├── legal.js            # Terms, Privacy, Cookie Policy, GDPR Center
│       └── admin.js            # Admin Command Center UI
├── server.js                   # Local server bootstrap
├── vercel.json                 # Vercel serverless & static routing config
├── .env.example
└── package.json
```

---

## Deploying to Vercel

1. Push this directory to a GitHub repository.
2. Import the repository in **Vercel** (`vercel.com/new`).
3. Set Environment Variables in Vercel Project Settings:
   - `NODE_ENV=production`
   - `JWT_SECRET=<strong-random-64-char-string>`
   - `SITE_URL=https://your-domain.vercel.app` (optional — auto-detected if omitted)
4. Deploy! `vercel.json` automatically routes static assets via Vercel CDN and all dynamic routes/APIs/SEO files through `api/index.js`.

> **Note on Serverless SQLite Persistence**: Because Vercel serverless functions have an ephemeral `/tmp` filesystem, `src/db.js` automatically switches to `/tmp/mk-watches.db` on Vercel and seeds it on cold start. For permanent cross-instance production writes, pair with Turso (libSQL) or Vercel Postgres.
