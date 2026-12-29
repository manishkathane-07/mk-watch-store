const { BRAND, getSiteUrl } = require('../config');
const { esc, formatMoney, formatDate, safeJsonParse } = require('../utils/helpers');
const {
  buildOrganizationSchema,
  buildWebsiteSchema,
  buildBreadcrumbSchema,
  buildProductSchema,
  buildBlogSchema,
  buildFaqSchema,
} = require('../utils/seo');
const { renderLayout } = require('./layout');
const { renderProductCard, renderBlogCard, renderBreadcrumb, renderStars } = require('./components');

function renderHomePage(req, { featuredProducts, latestBlogs, stats }) {
  const siteUrl = getSiteUrl(req);
  const categories = [
    { name: 'Chronograph', label: 'Chronographs', count: 'Column-Wheel Precision', img: '/images/watch-aurelia-chrono.jpg' },
    { name: 'Diver', label: 'Diver 300M', count: 'Ceramic & Titanium', img: '/images/watch-sovereign-diver.jpg' },
    { name: 'Automatic', label: 'Skeleton Icons', count: 'Open-Worked Calibres', img: '/images/watch-nocturne-skeleton.jpg' },
    { name: 'GMT', label: 'Meridian GMT', count: 'Dual Time Voyagers', img: '/images/watch-meridian-gmt.jpg' },
    { name: 'Women', label: 'Women’s Atelier', count: 'Mother-of-Pearl & Pavé', img: '/images/watch-celeste-women.jpg' },
    { name: 'Dress', label: 'Dress Heritage', count: 'Fluted 18k Gold Bezels', img: '/images/hero-watch.jpg' },
  ];

  const testimonials = [
    { name: 'Aarav Mehta', city: 'Mumbai', watch: 'MK Aurelia Chronograph', quote: 'The rose-gold tachymeter bezel paired with the midnight dial rivals heritage pieces at triple the price.' },
    { name: 'Nandini Iyer', city: 'Bengaluru', watch: 'MK Sovereign Diver 300M', quote: 'Zero play on the ceramic bezel and titanium comfort that makes me forget I am wearing a 300m dive instrument.' },
    { name: 'Vikramaditya Singh', city: 'New Delhi', watch: 'MK Imperial Fluted Noir', quote: 'Arrived inside a museum-worthy lacquer vault within 36 hours with GST invoice. Truly unforgettable modern horology.' },
  ];

  const content = `
  <!-- HERO SECTION -->
  <section class="relative w-full lg:min-h-[86vh] flex flex-col lg:flex-row lg:items-center overflow-hidden bg-obsidian border-b border-gold/15">
    <!-- Desktop full-bleed cinematic watch backdrop -->
    <img src="/images/hero-watch.jpg" alt="MK Imperial Fluted Noir luxury mechanical chronograph watch on dark basalt stone" class="hidden lg:block absolute inset-0 w-full h-full object-cover object-right opacity-90 scale-[1.01]">
    <div class="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/88 to-transparent"></div>
    <div class="hidden lg:block absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-[#09090B]/45"></div>

    <!-- Mobile clean top hero showcase frame (zero text overlap over bezel/crowns) -->
    <div class="relative lg:hidden w-full aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-[#0c0c0f]">
      <img src="/images/hero-watch.jpg" alt="MK Imperial Fluted Noir luxury mechanical chronograph watch on dark basalt stone" class="w-full h-full object-cover object-[78%_50%]">
      <div class="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/15 to-[#09090B]/30"></div>
      <div class="absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-2 px-3 py-1 rounded-full border border-gold/35 bg-obsidian/80 backdrop-blur-md text-[10px] uppercase tracking-[0.2em] text-gold-light">
        <span class="w-1.5 h-1.5 rounded-full bg-gold gold-dot-pulse"></span>
        Mumbai · 2026 Release
      </div>
    </div>

    <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-10 sm:pt-8 sm:pb-14 lg:py-20 w-full">
      <div class="max-w-2xl">
        <div class="hidden lg:inline-flex hero-enter items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-gold/30 bg-obsidian/70 backdrop-blur-md text-[11px] uppercase tracking-[0.24em] text-gold-light mb-7">
          <span class="w-1.5 h-1.5 rounded-full bg-gold gold-dot-pulse"></span>
          Mumbai Collection · 2026 Release
        </div>
        <h1 class="hero-enter hero-enter-delay-1 font-display text-[2.65rem] sm:text-6xl lg:text-7xl leading-[1.06] font-medium text-ivory tracking-tight">
          Time, Sculpted in <span class="text-gold-gradient italic">Obsidian &amp; Gold</span>
        </h1>
        <p class="hero-enter hero-enter-delay-2 text-sm sm:text-lg text-[#cfcac0] leading-relaxed mt-4 sm:mt-6 max-w-xl font-light">
          Discover Swiss-inspired automatic chronographs, 300m ceramic dive instruments, and hand-regulated dress watches crafted to outlast generations.
        </p>
        <div class="hero-enter hero-enter-delay-3 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 mt-7 sm:mt-10">
          <a href="/watches" class="btn-gold w-full sm:w-auto">Explore Collection</a>
          <a href="/watches/mk-imperial-fluted-obsidian" class="btn-outline-gold w-full sm:w-auto">View Flagship Piece</a>
        </div>
        <div class="hero-enter hero-enter-delay-3 grid grid-cols-3 gap-3 sm:gap-6 max-w-md mt-9 sm:mt-14 pt-6 sm:pt-8 border-t border-white/10">
          <div>
            <p class="font-display text-2xl sm:text-3xl text-gold-light" data-count="28" data-suffix="+">28+</p>
            <p class="text-[9.5px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.16em] text-pewter mt-1 leading-tight">Years Heritage</p>
          </div>
          <div>
            <p class="font-display text-2xl sm:text-3xl text-gold-light" data-count="70" data-suffix="h">70h</p>
            <p class="text-[9.5px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.16em] text-pewter mt-1 leading-tight">Power Reserve</p>
          </div>
          <div>
            <p class="font-display text-2xl sm:text-3xl text-gold-light" data-count="5" data-suffix=" Yr">5 Yr</p>
            <p class="text-[9.5px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.16em] text-pewter mt-1 leading-tight">Global Warranty</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- LUXURY MARQUEE TICKER -->
  <div class="w-full border-b border-white/5 bg-[#0c0c10] py-3 sm:py-3.5 overflow-hidden select-none">
    <div class="marquee-track text-[11px] uppercase tracking-[0.26em] text-pewter">
      ${Array(2)
        .fill(
          `<span class="flex items-center gap-10 pr-10">
            <span>Swiss-Inspired Automatic Calibres</span><span class="text-gold">◆</span>
            <span>Anti-Reflective Sapphire Crystal</span><span class="text-gold">◆</span>
            <span>Complimentary Insured Pan-India Shipping</span><span class="text-gold">◆</span>
            <span>7-Day 5-Position Regulation Test</span><span class="text-gold">◆</span>
            <span>18% GST Tax Invoice Included</span><span class="text-gold">◆</span>
            <span>5 to 7 Year Pan-India Warranty</span><span class="text-gold">◆</span>
          </span>`
        )
        .join('')}
    </div>
  </div>

  <!-- CURATED CATEGORIES -->
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-8 sm:mb-12 reveal">
      <div>
        <p class="text-[11px] uppercase tracking-[0.24em] text-gold-light">Curated Families</p>
        <h2 class="font-display text-3xl sm:text-5xl text-ivory mt-2">Explore by Silhouette</h2>
      </div>
      <a href="/watches" class="text-xs uppercase tracking-[0.18em] text-gold-light hover:underline">View All ${stats.productCount} Timepieces →</a>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
      ${categories
        .map(
          (c, i) => `
        <a href="/watches?category=${encodeURIComponent(c.name)}" class="reveal group relative aspect-[4/5] overflow-hidden rounded-sm border border-white/10 hover:border-gold/50 transition-all" style="transition-delay:${i * 50}ms">
          <img src="${c.img}" alt="${esc(c.label)} luxury watches" loading="lazy" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
          <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"></div>
          <div class="absolute inset-x-3 bottom-3">
            <h3 class="font-display text-xl text-ivory group-hover:text-gold-light transition-colors leading-tight">${esc(c.label)}</h3>
            <p class="text-[10px] uppercase tracking-[0.12em] text-pewter mt-0.5">${esc(c.count)}</p>
          </div>
        </a>`
        )
        .join('')}
    </div>
  </section>

  <!-- FEATURED TIMEPIECES -->
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
    <div class="text-center max-w-2xl mx-auto mb-14 reveal">
      <p class="text-[11px] uppercase tracking-[0.26em] text-gold-light">Signature Vault</p>
      <h2 class="font-display text-4xl sm:text-5xl text-ivory mt-2">Iconic MK Timepieces</h2>
      <p class="text-sm sm:text-base text-pewter mt-3">Hand-assembled luxury watches blending timeless proportion, sapphire durability, and regulated mechanical precision.</p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
      ${featuredProducts.map((p) => renderProductCard(p)).join('')}
    </div>

    <div class="text-center mt-12 reveal">
      <a href="/watches" class="btn-outline-gold">Browse Complete Catalog</a>
    </div>
  </section>

  <!-- CRAFTSMANSHIP EDITORIAL BANNER -->
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
    <div class="luxury-card overflow-hidden grid lg:grid-cols-2 reveal">
      <div class="relative aspect-[4/3] lg:aspect-auto overflow-hidden bg-[#0b0b0e]">
        <img src="/images/watch-nocturne-skeleton.jpg" alt="Inside MK Nocturne Skeleton open-worked mechanical watch calibre" loading="lazy" class="w-full h-full object-cover scale-110 transition-transform duration-1000 hover:scale-125">
        <div class="absolute inset-0 bg-gradient-to-tr from-black/60 via-transparent to-transparent"></div>
      </div>
      <div class="p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
        <p class="text-[11px] uppercase tracking-[0.24em] text-gold-light">Haute Horlogerie</p>
        <h2 class="font-display text-4xl sm:text-5xl text-ivory mt-3 leading-tight">218 Components. Zero Shortcuts.</h2>
        <p class="text-sm sm:text-base text-pewter leading-relaxed mt-5">
          Every MK automatic calibre is inspected under 20× loupe magnification, regulated in five positions over seven full days, and sealed beneath anti-reflective sapphire glass before receiving its engraved serial number.
        </p>
        <div class="grid grid-cols-2 gap-4 mt-8 text-xs">
          <div class="border border-white/10 p-4 rounded-sm">
            <span class="font-mono-num text-xl text-gold-light block">28,800</span>
            <span class="text-pewter uppercase tracking-wider mt-1 block">Vibrations / Hour</span>
          </div>
          <div class="border border-white/10 p-4 rounded-sm">
            <span class="font-mono-num text-xl text-gold-light block">9 Mohs</span>
            <span class="text-pewter uppercase tracking-wider mt-1 block">Sapphire Hardness</span>
          </div>
        </div>
        <div class="mt-9">
          <a href="/about" class="btn-gold">Discover Our Maison</a>
        </div>
      </div>
    </div>
  </section>

  <!-- TRUST PILLARS -->
  <section class="border-y border-white/5 bg-[#0c0c10] py-16">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      ${[
        { title: 'Insured Pan-India Delivery', desc: 'Complimentary armored courier across India on all orders above ₹25,000 with OTP verification.' },
        { title: 'Authenticity Guaranteed', desc: 'Serialized provenance certificate & GST tax invoice inside every lacquer vault.' },
        { title: '5–7 Year Warranty', desc: 'Dedicated service lounges in Mumbai, New Delhi & Bengaluru staffed by master horologists.' },
        { title: '30-Day Private Trial', desc: 'Unworn returns or exchanges effortlessly handled by our Indian concierge.' },
      ]
        .map(
          (item, i) => `
        <div class="reveal flex flex-col gap-2" style="transition-delay:${i * 70}ms">
          <span class="font-mono-num text-xs text-gold-light tracking-[0.2em]">0${i + 1}</span>
          <h3 class="font-display text-2xl text-ivory">${item.title}</h3>
          <p class="text-sm text-pewter leading-relaxed">${item.desc}</p>
        </div>`
        )
        .join('')}
    </div>
  </section>

  <!-- COLLECTOR TESTIMONIALS -->
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
    <div class="text-center max-w-xl mx-auto mb-12 reveal">
      <p class="text-[11px] uppercase tracking-[0.24em] text-gold-light">Collector Voices</p>
      <h2 class="font-display text-4xl sm:text-5xl text-ivory mt-2">Worn Across Continents</h2>
    </div>
    <div class="grid md:grid-cols-3 gap-6">
      ${testimonials
        .map(
          (t) => `
        <blockquote class="luxury-card p-7 flex flex-col justify-between reveal">
          <div>
            ${renderStars(5)}
            <p class="font-display text-2xl italic text-ivory leading-snug mt-4">“${esc(t.quote)}”</p>
          </div>
          <footer class="mt-6 pt-4 border-t border-white/5 text-xs">
            <p class="text-ivory font-semibold">${esc(t.name)} <span class="text-muted font-normal">· ${esc(t.city)}</span></p>
            <p class="text-gold-light mt-0.5">${esc(t.watch)}</p>
          </footer>
        </blockquote>`
        )
        .join('')}
    </div>
  </section>

  <!-- HOROLOGY JOURNAL (SEO BLOG PREVIEW) -->
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 reveal">
      <div>
        <p class="text-[11px] uppercase tracking-[0.24em] text-gold-light">The Horology Journal</p>
        <h2 class="font-display text-4xl sm:text-5xl text-ivory mt-2">Guides &amp; Watchmaking Essays</h2>
      </div>
      <a href="/blog" class="text-xs uppercase tracking-[0.18em] text-gold-light hover:underline">Read All ${stats.blogCount} Articles →</a>
    </div>
    <div class="grid md:grid-cols-3 gap-7">
      ${latestBlogs.map((b) => renderBlogCard(b)).join('')}
    </div>
  </section>
  `;

  return renderLayout({
    req,
    activeNav: 'home',
    seo: {
      title: 'MK Horology India — Premium Luxury Watches | Automatic Chronographs, Divers & GMTs',
      description:
        'Shop MK Horology India for luxury automatic chronographs, 300m emerald dive watches, skeleton tourbillons, dual-time GMTs, and gold dress watches in INR. Free insured pan-India shipping.',
      keywords:
        'MK watches India, luxury watches India, buy automatic watch online INR, rose gold chronograph Mumbai, titanium dive watch, skeleton watch, GMT travel watch, women luxury watch India',
      canonicalPath: '/',
      schemas: [buildOrganizationSchema(siteUrl), buildWebsiteSchema(siteUrl)],
    },
    content,
  });
}

function renderCatalogPage(req, { products, facets, filters }) {
  const siteUrl = getSiteUrl(req);
  const titleSuffix = filters.category && filters.category !== 'All' ? `${filters.category} Watches` : 'Luxury Watch Collection';

  const content = `
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
    ${renderBreadcrumb([{ name: 'Home', url: '/' }, { name: 'Collections', url: '/watches' }])}

    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/10">
      <div>
        <p class="text-[11px] uppercase tracking-[0.24em] text-gold-light">MK Vault Catalog</p>
        <h1 class="font-display text-4xl sm:text-6xl text-ivory mt-2">${esc(titleSuffix)}</h1>
        <p class="text-sm text-pewter mt-2 max-w-xl">Filter by complication, movement, strap architecture, and budget to find the timepiece engineered for your wrist.</p>
      </div>
      <p id="catalog-count" class="text-xs uppercase tracking-[0.18em] text-gold-light font-mono-num">${products.length} Timepieces</p>
    </div>

    <!-- Filter Controls -->
    <div class="luxury-card p-5 sm:p-6 mt-8 mb-10">
      <form id="catalog-filter-form" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
        <div class="lg:col-span-2">
          <label for="f-q" class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Search</label>
          <input id="f-q" name="q" type="search" value="${esc(filters.q || '')}" placeholder="Model, material, SKU..." class="mk-input text-sm">
        </div>
        <div>
          <label for="f-category" class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Category</label>
          <select id="f-category" name="category" class="mk-select text-sm">
            <option value="All">All Categories</option>
            ${facets.categories.map((c) => `<option value="${esc(c)}" ${filters.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label for="f-movement" class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Movement</label>
          <select id="f-movement" name="movement" class="mk-select text-sm">
            <option value="All">All Movements</option>
            ${facets.movements.map((m) => `<option value="${esc(m)}" ${filters.movement === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label for="f-maxPrice" class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Max Price</label>
          <select id="f-maxPrice" name="maxPrice" class="mk-select text-sm">
            <option value="">Any Budget</option>
            <option value="125000" ${filters.maxPrice === '125000' ? 'selected' : ''}>Under ₹1,25,000</option>
            <option value="175000" ${filters.maxPrice === '175000' ? 'selected' : ''}>Under ₹1,75,000</option>
            <option value="250000" ${filters.maxPrice === '250000' ? 'selected' : ''}>Under ₹2,50,000</option>
            <option value="400000" ${filters.maxPrice === '400000' ? 'selected' : ''}>Under ₹4,00,000</option>
          </select>
        </div>
        <div>
          <label for="f-sort" class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Sort By</label>
          <select id="f-sort" name="sort" class="mk-select text-sm">
            <option value="featured" ${filters.sort === 'featured' ? 'selected' : ''}>Featured</option>
            <option value="price_asc" ${filters.sort === 'price_asc' ? 'selected' : ''}>Price: Low to High</option>
            <option value="price_desc" ${filters.sort === 'price_desc' ? 'selected' : ''}>Price: High to Low</option>
            <option value="rating" ${filters.sort === 'rating' ? 'selected' : ''}>Highest Rated</option>
            <option value="newest" ${filters.sort === 'newest' ? 'selected' : ''}>Newest Arrivals</option>
          </select>
        </div>
      </form>
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 pt-4 border-t border-white/5 text-xs">
        <div class="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1 sm:pb-0">
          <button type="button" onclick="window.MKCatalog.setCategory('All')" class="shrink-0 px-3 py-1.5 rounded-full border border-white/15 hover:border-gold/50 text-pewter hover:text-ivory transition-colors">All</button>
          ${facets.categories.map((c) => `<button type="button" onclick="window.MKCatalog.setCategory('${esc(c)}')" class="shrink-0 px-3 py-1.5 rounded-full border ${filters.category === c ? 'border-gold text-gold-light bg-gold/10' : 'border-white/15 text-pewter hover:border-gold/50 hover:text-ivory'} transition-colors">${esc(c)}</button>`).join('')}
        </div>
        <button type="button" onclick="window.MKCatalog.reset()" class="text-gold-light uppercase tracking-[0.14em] hover:underline self-start sm:self-auto shrink-0">Reset Filters</button>
      </div>
    </div>

    <div id="catalog-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
      ${
        products.length
          ? products.map((p) => renderProductCard(p)).join('')
          : `<div class="col-span-full py-20 text-center luxury-card"><p class="font-display text-3xl text-ivory">No matching timepieces</p><p class="text-sm text-pewter mt-2">Try widening your price range or clearing filters.</p><button type="button" onclick="window.MKCatalog.reset()" class="btn-outline-gold mt-6">Show All Watches</button></div>`
      }
    </div>
  </section>
  `;

  return renderLayout({
    req,
    activeNav: 'watches',
    pageScript: '/js/catalog.js',
    seo: {
      title: `${titleSuffix} | MK Horology`,
      description: 'Browse MK Horology luxury watches. Filter by chronograph, diver, automatic skeleton, GMT, women’s pavé, movement type, and price.',
      keywords: 'luxury watch collection, buy watches online, chronograph watches, automatic watches, dive watches, GMT watches',
      canonicalPath: '/watches',
      schemas: [
        buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', url: '/' },
          { name: 'Collections', url: '/watches' },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: titleSuffix,
          itemListElement: products.map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: `${siteUrl}/watches/${p.slug}`,
            name: p.name,
          })),
        },
      ],
    },
    content,
  });
}

function renderProductDetailPage(req, { product, reviews, related }) {
  const siteUrl = getSiteUrl(req);
  const gallery = safeJsonParse(product.gallery_json, [product.image]);
  const highlights = safeJsonParse(product.highlights_json, []);
  const savings =
    product.compare_price && Number(product.compare_price) > Number(product.price)
      ? Number(product.compare_price) - Number(product.price)
      : 0;

  const content = `
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
    ${renderBreadcrumb([
      { name: 'Home', url: '/' },
      { name: 'Collections', url: '/watches' },
      { name: product.category, url: `/watches?category=${encodeURIComponent(product.category)}` },
      { name: product.name, url: `/watches/${product.slug}` },
    ])}

    <div class="grid lg:grid-cols-12 gap-10 lg:gap-14">
      <!-- Image Gallery -->
      <div class="lg:col-span-6 space-y-4">
        <div class="aspect-square rounded-sm overflow-hidden border border-gold/20 bg-[#0d0d11] relative group">
          <img id="pdp-main-image" src="${esc(product.image)}" alt="${esc(product.name)} — ${esc(product.subtitle)}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105">
          ${product.badge ? `<span class="absolute top-4 left-4 px-3 py-1 text-[10px] uppercase tracking-[0.18em] bg-obsidian/85 border border-gold/40 text-gold-light">${esc(product.badge)}</span>` : ''}
        </div>
        ${
          gallery.length > 1
            ? `<div class="grid grid-cols-4 gap-3">
                ${gallery
                  .map(
                    (img, i) => `
                  <button type="button" onclick="document.getElementById('pdp-main-image').src='${esc(img)}'" class="aspect-square rounded-sm overflow-hidden border ${i === 0 ? 'border-gold' : 'border-white/10 hover:border-gold/50'} transition-colors">
                    <img src="${esc(img)}" alt="${esc(product.name)} view ${i + 1}" class="w-full h-full object-cover">
                  </button>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </div>

      <!-- Details & Actions -->
      <div class="lg:col-span-6 flex flex-col">
        <p class="text-[11px] uppercase tracking-[0.26em] text-gold-light">${esc(product.collection)} · SKU ${esc(product.sku)}</p>
        <h1 class="font-display text-4xl sm:text-5xl text-ivory mt-2 leading-tight">${esc(product.name)}</h1>
        <p class="text-sm text-pewter mt-1.5">${esc(product.subtitle)}</p>

        <div class="flex items-center gap-3 mt-4">
          ${renderStars(product.rating)}
          <span class="text-sm text-ivory font-mono-num">${Number(product.rating).toFixed(1)}</span>
          <a href="#reviews-section" class="text-xs text-pewter hover:text-gold-light underline">(${Number(product.review_count || 0)} verified reviews)</a>
        </div>

        <div class="flex items-baseline gap-3.5 mt-6 pb-6 border-b border-white/10">
          <span class="font-mono-num text-3xl sm:text-4xl text-gold-light font-medium">${formatMoney(product.price)}</span>
          ${product.compare_price ? `<span class="font-mono-num text-lg text-muted line-through">${formatMoney(product.compare_price)}</span>` : ''}
          ${savings > 0 ? `<span class="text-xs uppercase tracking-wider px-2.5 py-1 bg-gold/15 border border-gold/35 text-gold-light rounded-sm">Save ${formatMoney(savings)}</span>` : ''}
        </div>

        <p class="text-[15px] text-[#d6d2c9] leading-relaxed mt-6">${esc(product.description)}</p>

        ${
          highlights.length
            ? `<ul class="mt-6 space-y-2.5 text-sm text-[#e5e0d7]">
                ${highlights.map((h) => `<li class="flex items-start gap-2.5"><span class="text-gold mt-0.5">◆</span><span>${esc(h)}</span></li>`).join('')}
              </ul>`
            : ''
        }

        <div class="mt-8 flex items-center gap-3 text-xs">
          ${
            Number(product.stock) > 0
              ? `<span class="w-2 h-2 rounded-full bg-emerald-400"></span><span class="text-emerald-300 font-medium">In Stock — ${Number(product.stock)} remaining in Mumbai Vault</span>`
              : `<span class="w-2 h-2 rounded-full bg-red-400"></span><span class="text-red-300 font-medium">Currently Sold Out</span>`
          }
        </div>

        <div class="mt-6 flex flex-col sm:flex-row gap-3">
          <div class="flex items-stretch gap-3 sm:contents">
            <div class="inline-flex items-center border border-white/15 rounded-sm bg-white/[0.02] shrink-0">
              <button type="button" onclick="const el=document.getElementById('pdp-qty'); el.value=Math.max(1,Number(el.value)-1)" class="px-4 py-3 text-pewter hover:text-white" aria-label="Decrease quantity">−</button>
              <input id="pdp-qty" type="number" min="1" max="${Math.max(1, Number(product.stock))}" value="1" class="w-12 text-center bg-transparent text-ivory font-mono-num focus:outline-none" aria-label="Quantity">
              <button type="button" onclick="const el=document.getElementById('pdp-qty'); el.value=Math.min(${Math.max(1, Number(product.stock))},Number(el.value)+1)" class="px-4 py-3 text-pewter hover:text-white" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" ${Number(product.stock) === 0 ? 'disabled' : ''} onclick="MK.addToCart(${product.id}, Number(document.getElementById('pdp-qty').value || 1))" class="btn-gold flex-1 !py-3.5">
              ${Number(product.stock) === 0 ? 'Sold Out' : 'Add to Vault Bag'}
            </button>
          </div>
          <button type="button" data-wishlist-btn="${product.id}" onclick="MK.toggleWishlist(${product.id})" class="btn-outline-gold !px-4 w-full sm:w-auto" aria-label="Toggle wishlist" aria-pressed="false">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.35-9.5-8.5C.8 9.05 2.7 5.5 6.3 5.5c2 0 3.4 1.05 4.2 2.2.8-1.15 2.2-2.2 4.2-2.2 3.6 0 5.5 3.55 3.8 7-2 4.15-9.5 8.5-9.5 8.5z" stroke-linejoin="round"/></svg>
            <span class="sm:hidden">Save to Wishlist</span>
          </button>
        </div>

        <div class="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2.5 sm:gap-3 mt-7 sm:mt-8 pt-6 border-t border-white/10 text-center text-[11px] text-pewter">
          <div class="p-3 border border-white/5 rounded-sm bg-white/[0.015]"><span class="text-gold-light block font-semibold">Free Shipping</span>Insured over ₹25,000</div>
          <div class="p-3 border border-white/5 rounded-sm bg-white/[0.015]"><span class="text-gold-light block font-semibold">${esc(product.warranty)}</span>India &amp; global</div>
          <div class="p-3 border border-white/5 rounded-sm bg-white/[0.015]"><span class="text-gold-light block font-semibold">30-Day Returns</span>Effortless concierge</div>
        </div>
      </div>
    </div>

    <!-- Technical Specifications -->
    <section class="mt-14 sm:mt-20 pt-10 sm:pt-14 border-t border-white/10">
      <h2 class="font-display text-3xl sm:text-4xl text-ivory mb-6 sm:mb-8">Technical Specifications</h2>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        ${[
          ['Reference / SKU', product.sku],
          ['Case Diameter', product.case_diameter],
          ['Case Material', product.case_material],
          ['Movement', product.movement],
          ['Strap / Bracelet', product.strap_material],
          ['Water Resistance', product.water_resistance],
          ['Crystal', product.crystal],
          ['Power Reserve', product.power_reserve],
        ]
          .map(
            ([label, val]) => `
          <div class="luxury-card p-5">
            <p class="text-[10px] uppercase tracking-[0.2em] text-muted">${esc(label)}</p>
            <p class="text-sm text-ivory font-medium mt-1.5">${esc(val)}</p>
          </div>`
          )
          .join('')}
      </div>
    </section>

    <!-- Customer Reviews -->
    <section id="reviews-section" class="mt-20 pt-14 border-t border-white/10 grid lg:grid-cols-12 gap-12">
      <div class="lg:col-span-7 space-y-5">
        <div class="flex items-end justify-between">
          <div>
            <p class="text-[11px] uppercase tracking-[0.22em] text-gold-light">Verified Ownership</p>
            <h2 class="font-display text-3xl sm:text-4xl text-ivory mt-1">Collector Reviews (${reviews.length})</h2>
          </div>
          <div class="text-right">
            <p class="font-mono-num text-3xl text-gold-light">${Number(product.rating).toFixed(1)}</p>
            ${renderStars(product.rating)}
          </div>
        </div>
        <div id="reviews-list" class="space-y-4">
          ${reviews
            .map(
              (r) => `
            <article class="luxury-card p-6">
              <div class="flex items-start justify-between gap-4">
                <div>
                  ${renderStars(r.rating)}
                  <h3 class="font-display text-2xl text-ivory mt-1.5">${esc(r.title)}</h3>
                </div>
                <span class="text-[11px] text-muted">${esc(formatDate(r.created_at))}</span>
              </div>
              <p class="text-sm text-pewter leading-relaxed mt-3">${esc(r.comment)}</p>
              <p class="text-xs text-gold-light mt-4">${esc(r.author_name)} <span class="text-emerald-400 ml-2">✓ Verified Owner</span></p>
            </article>`
            )
            .join('')}
        </div>
      </div>

      <div class="lg:col-span-5">
        <div class="luxury-card p-7 sticky top-28">
          <h3 class="font-display text-2xl text-ivory">Share Your Experience</h3>
          <p class="text-xs text-pewter mt-1 mb-5">${req.user ? `Reviewing as ${esc(req.user.name)}` : 'Sign in to submit a verified collector review.'}</p>
          ${
            req.user
              ? `<form id="review-form" data-slug="${esc(product.slug)}" class="space-y-4">
                  <div>
                    <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Rating</label>
                    <select name="rating" class="mk-select text-sm">
                      <option value="5">5 Stars — Exceptional</option>
                      <option value="4">4 Stars — Impressive</option>
                      <option value="3">3 Stars — Good</option>
                      <option value="2">2 Stars — Fair</option>
                      <option value="1">1 Star — Needs Improvement</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Headline</label>
                    <input name="title" required minlength="3" placeholder="Sum up your impression" class="mk-input text-sm">
                  </div>
                  <div>
                    <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Review</label>
                    <textarea name="comment" required minlength="10" rows="4" placeholder="How does it wear, finish, and keep time?" class="mk-textarea text-sm"></textarea>
                  </div>
                  <button type="submit" class="btn-gold w-full">Publish Review</button>
                </form>`
              : `<a href="/account?next=/watches/${esc(product.slug)}" class="btn-gold w-full">Sign In to Write a Review</a>`
          }
        </div>
      </div>
    </section>

    <!-- Related Timepieces -->
    <section class="mt-20 pt-14 border-t border-white/10">
      <h2 class="font-display text-3xl sm:text-4xl text-ivory mb-8">You May Also Admire</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
        ${related.map((p) => renderProductCard(p)).join('')}
      </div>
    </section>
  </section>
  `;

  return renderLayout({
    req,
    activeNav: 'watches',
    pageScript: '/js/product.js',
    seo: {
      title: product.meta_title || `${product.name} | MK Horology`,
      description: product.meta_description || product.description.slice(0, 155),
      keywords: product.meta_keywords || `${product.name}, ${product.category} watch, MK Horology`,
      canonicalPath: `/watches/${product.slug}`,
      image: product.image,
      type: 'product',
      schemas: [
        buildProductSchema(siteUrl, product, reviews),
        buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', url: '/' },
          { name: 'Collections', url: '/watches' },
          { name: product.name, url: `/watches/${product.slug}` },
        ]),
      ],
    },
    content,
  });
}

function renderBlogListPage(req, { blogs, activeCategory }) {
  const siteUrl = getSiteUrl(req);
  const categories = ['All', ...new Set(blogs.map((b) => b.category))];

  const content = `
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
    ${renderBreadcrumb([{ name: 'Home', url: '/' }, { name: 'Journal', url: '/blog' }])}

    <div class="max-w-3xl">
      <p class="text-[11px] uppercase tracking-[0.26em] text-gold-light">MK Horology Journal</p>
      <h1 class="font-display text-4xl sm:text-6xl text-ivory mt-2 leading-tight">Stories, Guides &amp; Mechanical Craft</h1>
      <p class="text-base text-pewter mt-4">In-depth buyer’s guides, movement comparisons, monsoon care rituals, and water-resistance explainers authored by our Indian master watchmakers.</p>
    </div>

    <div class="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 mt-8 mb-10 sm:mb-12 pb-4 sm:pb-6 border-b border-white/10">
      ${categories
        .map(
          (c) => `<a href="${c === 'All' ? '/blog' : `/blog?category=${encodeURIComponent(c)}`}" class="shrink-0 px-4 py-1.5 text-xs uppercase tracking-[0.14em] rounded-full border ${activeCategory === c ? 'border-gold text-gold-light bg-gold/10' : 'border-white/15 text-pewter hover:border-gold/50 hover:text-ivory'} transition-colors">${esc(c)}</a>`
        )
        .join('')}
    </div>

    <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
      ${blogs.map((b) => renderBlogCard(b)).join('')}
    </div>
  </section>`;

  return renderLayout({
    req,
    activeNav: 'blog',
    seo: {
      title: 'Horology Journal — Luxury Watch Guides & Essays | MK Horology',
      description: 'Explore expert luxury watch guides: how to buy a watch, automatic vs quartz comparison, chronograph subdials, dive ratings, care tips, and 2026 trends.',
      keywords: 'watch blog, luxury watch guides, automatic vs quartz, chronograph guide, watch care tips, 2026 watch trends',
      canonicalPath: '/blog',
      schemas: [
        buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', url: '/' },
          { name: 'Journal', url: '/blog' },
        ]),
      ],
    },
    content,
  });
}

function renderBlogDetailPage(req, { blog, related }) {
  const siteUrl = getSiteUrl(req);
  const faqs = safeJsonParse(blog.faq_json, []);
  const schemas = [
    buildBlogSchema(siteUrl, blog),
    buildBreadcrumbSchema(siteUrl, [
      { name: 'Home', url: '/' },
      { name: 'Journal', url: '/blog' },
      { name: blog.title, url: `/blog/${blog.slug}` },
    ]),
  ];
  const faqSchema = buildFaqSchema(faqs);
  if (faqSchema) schemas.push(faqSchema);

  const content = `
  <article class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
    ${renderBreadcrumb([
      { name: 'Home', url: '/' },
      { name: 'Journal', url: '/blog' },
      { name: blog.category, url: `/blog?category=${encodeURIComponent(blog.category)}` },
      { name: blog.title, url: `/blog/${blog.slug}` },
    ])}

    <header class="mb-10">
      <div class="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-gold-light mb-4">
        <span>${esc(blog.category)}</span>
        <span class="w-1 h-1 rounded-full bg-gold/50"></span>
        <span class="text-pewter">${esc(blog.read_time)}</span>
        <span class="w-1 h-1 rounded-full bg-gold/50"></span>
        <span class="text-pewter">${esc(formatDate(blog.published_at))}</span>
      </div>
      <h1 class="font-display text-4xl sm:text-5xl lg:text-6xl text-ivory leading-[1.08]">${esc(blog.title)}</h1>
      <p class="text-lg text-pewter leading-relaxed mt-5">${esc(blog.excerpt)}</p>
      <div class="flex items-center gap-3 mt-7 pt-6 border-t border-white/10">
        <div class="w-10 h-10 rounded-full bg-gold/15 border border-gold/35 flex items-center justify-center font-crest text-gold-light text-sm">${esc(blog.author.slice(0, 1))}</div>
        <div>
          <p class="text-sm text-ivory font-medium">${esc(blog.author)}</p>
          <p class="text-xs text-muted">${esc(blog.author_role || 'MK Editorial')}</p>
        </div>
      </div>
    </header>

    <div class="aspect-[16/9] rounded-sm overflow-hidden border border-gold/20 mb-12 bg-[#0c0c0f]">
      <img src="${esc(blog.image)}" alt="${esc(blog.title)}" class="w-full h-full object-cover">
    </div>

    <div class="editorial-prose">
      ${blog.content_html}
    </div>

    ${
      faqs.length
        ? `<section class="mt-14 pt-10 border-t border-white/10">
            <h2 class="font-display text-3xl text-ivory mb-6">Frequently Asked Questions</h2>
            <div class="space-y-4">
              ${faqs
                .map(
                  (f) => `
                <details class="luxury-card p-5 group">
                  <summary class="cursor-pointer font-medium text-ivory flex items-center justify-between gap-4">
                    <span>${esc(f.q)}</span>
                    <span class="text-gold-light transition-transform group-open:rotate-45 text-lg">+</span>
                  </summary>
                  <p class="text-sm text-pewter leading-relaxed mt-3 pt-3 border-t border-white/5">${esc(f.a)}</p>
                </details>`
                )
                .join('')}
            </div>
          </section>`
        : ''
    }

    <div class="mt-12 pt-8 border-t border-white/10 flex flex-wrap gap-2">
      ${String(blog.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => `<span class="px-3 py-1 text-[11px] uppercase tracking-wider border border-white/10 text-pewter rounded-sm">#${esc(t)}</span>`)
        .join('')}
    </div>
  </article>

  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-white/10">
    <h2 class="font-display text-3xl sm:text-4xl text-ivory mb-8">Continue Reading</h2>
    <div class="grid md:grid-cols-3 gap-7">
      ${related.map((b) => renderBlogCard(b)).join('')}
    </div>
  </section>`;

  return renderLayout({
    req,
    activeNav: 'blog',
    seo: {
      title: blog.meta_title || `${blog.title} | MK Horology`,
      description: blog.meta_description || blog.excerpt,
      keywords: blog.meta_keywords || blog.tags,
      canonicalPath: `/blog/${blog.slug}`,
      image: blog.image,
      type: 'article',
      schemas,
    },
    content,
  });
}

function renderAboutPage(req) {
  const siteUrl = getSiteUrl(req);
  const content = `
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
    ${renderBreadcrumb([{ name: 'Home', url: '/' }, { name: 'Maison', url: '/about' }])}
    <div class="grid lg:grid-cols-2 gap-12 items-center">
      <div>
        <p class="text-[11px] uppercase tracking-[0.26em] text-gold-light">Our Heritage · Est. ${BRAND.founded}</p>
        <h1 class="font-display text-5xl sm:text-6xl text-ivory mt-3 leading-tight">Crafted in Mumbai. Built for Eternity.</h1>
        <p class="text-base text-pewter leading-relaxed mt-6">
          Founded in ${BRAND.founded}, MK Horology began as an independent Indian watch atelier dedicated to bringing museum-grade mechanical proportions, anti-reflective sapphire architecture, and regulated automatic calibres directly to Indian collectors without legacy import markups.
        </p>
        <p class="text-base text-pewter leading-relaxed mt-4">
          Every silhouette passes through 140 finishing stages—from coin-edge fluted gold bezels to soft-iron anti-magnetic shields—ensuring beauty that endures daily life and ceremonial evenings alike.
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <a href="/watches" class="btn-gold">Explore Timepieces</a>
          <a href="/contact" class="btn-outline-gold">Book a Concierge Visit</a>
        </div>
      </div>
      <div class="luxury-card overflow-hidden aspect-[4/3]">
        <img src="/images/hero-watch.jpg" alt="MK Horology flagship chronograph craftsmanship" class="w-full h-full object-cover">
      </div>
    </div>

    <div class="grid md:grid-cols-3 gap-6 mt-20">
      ${[
        { year: '1998', title: 'The First Atelier', desc: 'Master watchmakers open the original MK workshop in South Mumbai with 12 numbered dress prototypes.' },
        { year: '2012', title: 'Sovereign Abyss Launch', desc: 'Introduction of our signature grade-5 titanium 300m ceramic diver engineered for both Indian coasts and formal cuffs.' },
        { year: '2026', title: 'Pan-India Collector Maison', desc: 'Direct-to-collector boutiques spanning Mumbai, New Delhi, and Bengaluru backed by GST provenance and 5–7 year warranties.' },
      ]
        .map(
          (m) => `
        <div class="luxury-card p-8">
          <span class="font-crest text-3xl text-gold-gradient">${m.year}</span>
          <h2 class="font-display text-2xl text-ivory mt-3">${m.title}</h2>
          <p class="text-sm text-pewter leading-relaxed mt-2">${m.desc}</p>
        </div>`
        )
        .join('')}
    </div>
  </section>`;

  return renderLayout({
    req,
    activeNav: 'about',
    seo: {
      title: 'About MK Horology India — Heritage, Craftsmanship & Mumbai Atelier',
      description: 'Discover the story behind MK Horology India, our watchmaking roots since 1998, sapphire engineering, and direct-to-collector promise.',
      canonicalPath: '/about',
      schemas: [
        buildOrganizationSchema(siteUrl),
        buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', url: '/' },
          { name: 'Maison', url: '/about' },
        ]),
      ],
    },
    content,
  });
}

function renderContactPage(req) {
  const siteUrl = getSiteUrl(req);
  const content = `
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
    ${renderBreadcrumb([{ name: 'Home', url: '/' }, { name: 'Concierge', url: '/contact' }])}
    <div class="grid lg:grid-cols-12 gap-12">
      <div class="lg:col-span-5 space-y-6">
        <p class="text-[11px] uppercase tracking-[0.26em] text-gold-light">Private Concierge</p>
        <h1 class="font-display text-5xl text-ivory leading-tight">At Your Service Worldwide</h1>
        <p class="text-sm sm:text-base text-pewter leading-relaxed">
          Whether you need sizing guidance, warranty servicing, corporate gifting, or private viewing appointments, our horology specialists reply within 24 hours.
        </p>
        <div class="space-y-4 pt-4">
          <div class="luxury-card p-5">
            <p class="text-[10px] uppercase tracking-[0.2em] text-gold-light">Mumbai Flagship (HQ)</p>
            <p class="text-sm text-ivory mt-1">${esc(BRAND.address)}</p>
          </div>
          <div class="luxury-card p-5">
            <p class="text-[10px] uppercase tracking-[0.2em] text-gold-light">New Delhi Boutique</p>
            <p class="text-sm text-ivory mt-1">${esc(BRAND.indiaBoutique)}</p>
          </div>
          <div class="luxury-card p-5">
            <p class="text-[10px] uppercase tracking-[0.2em] text-gold-light">Bengaluru Lounge</p>
            <p class="text-sm text-ivory mt-1">${esc(BRAND.bengaluruBoutique)}</p>
          </div>
          <div class="luxury-card p-5">
            <p class="text-[10px] uppercase tracking-[0.2em] text-gold-light">Direct India Desk</p>
            <p class="text-sm text-ivory mt-1">${esc(BRAND.phone)} · ${esc(BRAND.email)}</p>
          </div>
        </div>
      </div>

      <div class="lg:col-span-7">
        <div class="luxury-card p-8 sm:p-10">
          <h2 class="font-display text-3xl text-ivory mb-2">Send a Private Inquiry</h2>
          <p class="text-xs text-pewter mb-6">All inquiries are stored securely in compliance with GDPR.</p>
          <form id="contact-form" class="space-y-5">
            <div class="grid sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Full Name</label>
                <input name="name" required value="${req.user ? esc(req.user.name) : ''}" placeholder="Your name" class="mk-input text-sm">
              </div>
              <div>
                <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Email Address</label>
                <input name="email" type="email" required value="${req.user ? esc(req.user.email) : ''}" placeholder="you@example.com" class="mk-input text-sm">
              </div>
            </div>
            <div>
              <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Subject</label>
              <input name="subject" required placeholder="Sizing advice, order support, private viewing..." class="mk-input text-sm">
            </div>
            <div>
              <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Message</label>
              <textarea name="message" required rows="5" minlength="10" placeholder="How may our concierge assist you today?" class="mk-textarea text-sm"></textarea>
            </div>
            <button type="submit" class="btn-gold">Send Inquiry</button>
          </form>
        </div>
      </div>
    </div>
  </section>
  <script>
    document.getElementById('contact-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        const res = await MK.api('/api/contact', {
          method: 'POST',
          body: Object.fromEntries(fd.entries())
        });
        MK.toast(res.message, 'success');
        e.target.reset();
      } catch (err) {
        MK.toast(err.message, 'error');
      }
    });
  </script>`;

  return renderLayout({
    req,
    activeNav: 'contact',
    seo: {
      title: 'Contact Concierge — Mumbai, New Delhi & Bengaluru | MK Horology India',
      description: 'Reach MK Horology India for private watch consultations, warranty servicing, sizing advice, GST invoices, and order support.',
      canonicalPath: '/contact',
      schemas: [
        buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', url: '/' },
          { name: 'Concierge', url: '/contact' },
        ]),
      ],
    },
    content,
  });
}

module.exports = {
  renderHomePage,
  renderCatalogPage,
  renderProductDetailPage,
  renderBlogListPage,
  renderBlogDetailPage,
  renderAboutPage,
  renderContactPage,
};
