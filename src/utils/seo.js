const { BRAND, getSiteUrl } = require('../config');
const { esc } = require('./helpers');

function buildOrganizationSchema(siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND.fullName,
    alternateName: 'MK Watches',
    url: siteUrl,
    logo: `${siteUrl}/favicon.svg`,
    foundingDate: BRAND.founded,
    email: BRAND.email,
    telephone: BRAND.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Level 2, Jio World Plaza, Bandra Kurla Complex',
      addressLocality: 'Mumbai',
      addressRegion: 'Maharashtra',
      postalCode: '400051',
      addressCountry: 'IN',
    },
    sameAs: [
      'https://instagram.com/mkhorologyindia',
      'https://twitter.com/mkhorologyin',
      'https://facebook.com/mkhorologyindia',
      'https://youtube.com/@mkhorologyindia',
    ],
  };
}

function buildWebsiteSchema(siteUrl) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: BRAND.fullName,
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/watches?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

function buildBreadcrumbSchema(siteUrl, items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      item: it.url.startsWith('http') ? it.url : `${siteUrl}${it.url}`,
    })),
  };
}

function buildProductSchema(siteUrl, product, reviews = []) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: [`${siteUrl}${product.image}`],
    description: product.description,
    sku: product.sku,
    mpn: product.sku,
    category: product.category,
    brand: {
      '@type': 'Brand',
      name: BRAND.fullName,
    },
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/watches/${product.slug}`,
      priceCurrency: BRAND.currency,
      price: Number(product.price).toFixed(2),
      priceValidUntil: '2027-12-31',
      availability:
        Number(product.stock) > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: BRAND.fullName,
      },
    },
  };

  if (Number(product.review_count) > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(product.rating).toFixed(1),
      reviewCount: Number(product.review_count),
      bestRating: '5',
      worstRating: '1',
    };
  }

  if (reviews && reviews.length > 0) {
    schema.review = reviews.slice(0, 5).map((r) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: r.author_name },
      datePublished: String(r.created_at || '').slice(0, 10),
      reviewBody: r.comment,
      name: r.title,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: String(r.rating),
        bestRating: '5',
        worstRating: '1',
      },
    }));
  }

  return schema;
}

function buildBlogSchema(siteUrl, blog) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteUrl}/blog/${blog.slug}`,
    },
    headline: blog.title,
    description: blog.meta_description || blog.excerpt,
    image: [`${siteUrl}${blog.image}`],
    datePublished: String(blog.published_at || '').replace(' ', 'T') + 'Z',
    dateModified: String(blog.updated_at || blog.published_at || '').replace(' ', 'T') + 'Z',
    author: {
      '@type': 'Person',
      name: blog.author,
      jobTitle: blog.author_role || 'Horology Writer',
    },
    publisher: {
      '@type': 'Organization',
      name: BRAND.fullName,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/favicon.svg`,
      },
    },
    articleSection: blog.category,
    keywords: blog.meta_keywords || blog.tags,
  };
}

function buildFaqSchema(faqs) {
  if (!Array.isArray(faqs) || faqs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };
}

function renderSeoHead(req, meta = {}) {
  const siteUrl = getSiteUrl(req);
  const pathUrl = meta.canonicalPath || req.originalUrl.split('?')[0] || '/';
  const canonical = `${siteUrl}${pathUrl.startsWith('/') ? pathUrl : '/' + pathUrl}`;
  const title = meta.title || 'MK Horology India — Premium Luxury Watches in INR';
  const description =
    meta.description ||
    'Discover MK Horology India — luxury automatic chronographs, ceramic dive watches, skeleton tourbillons, flyer GMTs, and gold dress watches. Free insured pan-India delivery.';
  const keywords =
    meta.keywords ||
    'MK watches India, luxury watches India, automatic chronograph India, dive watch INR, skeleton watch Mumbai, GMT watch, gold dress watch';
  const ogImage = meta.image
    ? (meta.image.startsWith('http') ? meta.image : `${siteUrl}${meta.image}`)
    : `${siteUrl}/images/hero-watch.jpg`;
  const ogType = meta.type || 'website';
  const robots = meta.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const schemas = Array.isArray(meta.schemas) ? meta.schemas.filter(Boolean) : [];
  const schemaScripts = schemas
    .map(
      (s) =>
        `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`
    )
    .join('\n  ');

  const googleVerify = process.env.GOOGLE_SITE_VERIFICATION
    ? `<meta name="google-site-verification" content="${esc(process.env.GOOGLE_SITE_VERIFICATION)}">`
    : '<!-- Set GOOGLE_SITE_VERIFICATION env var for Google Search Console -->';
  const bingVerify = process.env.BING_SITE_VERIFICATION
    ? `<meta name="msvalidate.01" content="${esc(process.env.BING_SITE_VERIFICATION)}">`
    : '<!-- Set BING_SITE_VERIFICATION env var for Bing Webmaster Tools -->';

  return `
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="keywords" content="${esc(keywords)}">
  <meta name="author" content="MK Horology">
  <meta name="robots" content="${robots}">
  <meta name="googlebot" content="${robots}">
  <meta name="bingbot" content="${robots}">
  <link rel="canonical" href="${esc(canonical)}">
  <link rel="alternate" hreflang="en-IN" href="${esc(canonical)}">
  <link rel="alternate" hreflang="en" href="${esc(canonical)}">
  ${googleVerify}
  ${bingVerify}

  <!-- Open Graph / Facebook / LinkedIn -->
  <meta property="og:site_name" content="${esc(BRAND.fullName)}">
  <meta property="og:type" content="${esc(ogType)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(ogImage)}">
  <meta property="og:locale" content="en_IN">

  <!-- Twitter / X Cards -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(ogImage)}">

  <!-- Brand Icons & PWA Manifest -->
  <meta name="theme-color" content="#09090B">
  <meta name="msapplication-TileColor" content="#09090B">
  <meta name="msapplication-config" content="/browserconfig.xml">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="apple-touch-icon" href="/favicon.svg">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="author" href="/humans.txt">

  <!-- Structured Data (Schema.org JSON-LD) -->
  ${schemaScripts}
  `.trim();
}

module.exports = {
  buildOrganizationSchema,
  buildWebsiteSchema,
  buildBreadcrumbSchema,
  buildProductSchema,
  buildBlogSchema,
  buildFaqSchema,
  renderSeoHead,
};
