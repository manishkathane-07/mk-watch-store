const { esc, formatMoney, formatDate } = require('../utils/helpers');

function renderStars(rating = 5) {
  const full = Math.round(Number(rating || 5));
  let html = '<span class="inline-flex items-center gap-0.5 text-gold" aria-label="' + esc(rating) + ' out of 5 stars">';
  for (let i = 1; i <= 5; i++) {
    html += `<svg class="w-3.5 h-3.5" viewBox="0 0 20 20" fill="${i <= full ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.3"><path d="M10 1.8l2.5 5.1 5.6.8-4.1 4 .96 5.6L10 14.6l-4.96 2.7.96-5.6-4.1-4 5.6-.8L10 1.8z"/></svg>`;
  }
  html += '</span>';
  return html;
}

function renderProductCard(p) {
  const discount =
    p.compare_price && Number(p.compare_price) > Number(p.price)
      ? Math.round(((Number(p.compare_price) - Number(p.price)) / Number(p.compare_price)) * 100)
      : 0;
  return `
  <article class="watch-card group">
    <div class="watch-card-media">
      <a href="/watches/${esc(p.slug)}" class="block w-full h-full" aria-label="View ${esc(p.name)}">
        <img src="${esc(p.image)}" alt="${esc(p.name)} — ${esc(p.subtitle)}" loading="lazy">
      </a>
      <div class="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
        ${p.badge ? `<span class="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] bg-obsidian/85 border border-gold/40 text-gold-light backdrop-blur-sm">${esc(p.badge)}</span>` : ''}
        ${discount > 0 ? `<span class="px-2 py-0.5 text-[10px] font-mono-num uppercase tracking-wider bg-gold text-[#0a0907] font-semibold w-fit">−${discount}%</span>` : ''}
        ${Number(p.stock) === 0 ? `<span class="px-2 py-0.5 text-[10px] uppercase tracking-wider bg-red-950/90 border border-red-400/40 text-red-300 w-fit">Sold Out</span>` : ''}
      </div>
      <div class="absolute top-3 right-3 flex flex-col gap-2">
        <button type="button" data-wishlist-btn="${p.id}" onclick="MK.toggleWishlist(${p.id})" class="w-9 h-9 rounded-full bg-obsidian/80 border border-white/15 hover:border-gold/50 text-ivory flex items-center justify-center backdrop-blur-sm transition-all" aria-label="Save ${esc(p.name)} to wishlist" aria-pressed="false">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.35-9.5-8.5C.8 9.05 2.7 5.5 6.3 5.5c2 0 3.4 1.05 4.2 2.2.8-1.15 2.2-2.2 4.2-2.2 3.6 0 5.5 3.55 3.8 7-2 4.15-9.5 8.5-9.5 8.5z" stroke-linejoin="round"/></svg>
        </button>
        <button type="button" onclick="MK.openQuickView('${esc(p.slug)}')" class="w-9 h-9 rounded-full bg-obsidian/80 border border-white/15 hover:border-gold/50 text-ivory flex items-center justify-center backdrop-blur-sm transition-all" aria-label="Quick view ${esc(p.name)}">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>
        </button>
      </div>
      <div class="watch-card-actions absolute inset-x-3 bottom-3">
        <button type="button" ${Number(p.stock) === 0 ? 'disabled' : ''} onclick="MK.addToCart(${p.id}, 1)" class="btn-gold w-full !py-2.5 shadow-xl">
          ${Number(p.stock) === 0 ? 'Out of Stock' : 'Add to Vault Bag'}
        </button>
      </div>
    </div>
    <div class="p-4 sm:p-5 flex-1 flex flex-col">
      <div class="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.18em] text-gold/90">
        <span class="truncate">${esc(p.category)}</span>
        <span class="text-muted shrink-0">${esc(p.case_diameter)}</span>
      </div>
      <a href="/watches/${esc(p.slug)}" class="font-display text-[1.4rem] sm:text-2xl text-ivory hover:text-gold-light transition-colors mt-1.5 leading-tight">${esc(p.name)}</a>
      <p class="text-xs text-pewter mt-1 line-clamp-1">${esc(p.subtitle)}</p>
      <div class="mt-auto pt-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-2 border-t border-white/5">
        <div class="flex items-baseline gap-2">
          <span class="font-mono-num text-base sm:text-lg text-gold-light font-medium">${formatMoney(p.price)}</span>
          ${p.compare_price ? `<span class="font-mono-num text-[11px] sm:text-xs text-muted line-through">${formatMoney(p.compare_price)}</span>` : ''}
        </div>
        <div class="flex items-center gap-1.5 text-xs text-pewter">
          ${renderStars(p.rating)}
          <span class="font-mono-num">(${Number(p.review_count || 0)})</span>
        </div>
      </div>
    </div>
  </article>`;
}

function renderBlogCard(b) {
  return `
  <article class="luxury-card overflow-hidden flex flex-col group">
    <a href="/blog/${esc(b.slug)}" class="block aspect-[16/10] overflow-hidden bg-[#0c0c0f]">
      <img src="${esc(b.image)}" alt="${esc(b.title)}" loading="lazy" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105">
    </a>
    <div class="p-6 flex-1 flex flex-col">
      <div class="flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-gold-light">
        <span>${esc(b.category)}</span>
        <span class="w-1 h-1 rounded-full bg-gold/40"></span>
        <span class="text-muted">${esc(b.read_time)}</span>
      </div>
      <a href="/blog/${esc(b.slug)}" class="font-display text-2xl text-ivory group-hover:text-gold-light transition-colors mt-2.5 leading-snug">${esc(b.title)}</a>
      <p class="text-sm text-pewter leading-relaxed mt-3 line-clamp-3">${esc(b.excerpt)}</p>
      <div class="mt-auto pt-5 flex items-center justify-between border-t border-white/5 text-xs text-muted">
        <span>${esc(formatDate(b.published_at))}</span>
        <a href="/blog/${esc(b.slug)}" class="text-gold-light uppercase tracking-[0.14em] text-[11px] hover:underline">Read Essay →</a>
      </div>
    </div>
  </article>`;
}

function renderBreadcrumb(items) {
  return `
  <nav aria-label="Breadcrumb" class="mb-6 text-xs text-pewter">
    <ol class="flex flex-wrap items-center gap-2">
      ${items
        .map((it, i) => {
          const isLast = i === items.length - 1;
          return isLast
            ? `<li class="text-gold-light truncate max-w-[260px]" aria-current="page">${esc(it.name)}</li>`
            : `<li><a href="${esc(it.url)}" class="hover:text-ivory transition-colors">${esc(it.name)}</a></li><li class="text-muted">/</li>`;
        })
        .join('')}
    </ol>
  </nav>`;
}

module.exports = { renderStars, renderProductCard, renderBlogCard, renderBreadcrumb };
