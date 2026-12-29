(function () {
  const form = document.getElementById('catalog-filter-form');
  const grid = document.getElementById('catalog-grid');
  const countEl = document.getElementById('catalog-count');
  if (!form || !grid) return;

  function renderStarsMini(r) {
    const n = Math.round(Number(r || 5));
    let out = '<span class="inline-flex items-center gap-0.5 text-gold">';
    for (let i = 1; i <= 5; i++) {
      out += `<svg class="w-3.5 h-3.5" viewBox="0 0 20 20" fill="${i <= n ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.3"><path d="M10 1.8l2.5 5.1 5.6.8-4.1 4 .96 5.6L10 14.6l-4.96 2.7.96-5.6-4.1-4 5.6-.8L10 1.8z"/></svg>`;
    }
    return out + '</span>';
  }

  function cardHtml(p) {
    const disc = p.compare_price && Number(p.compare_price) > Number(p.price)
      ? Math.round(((Number(p.compare_price) - Number(p.price)) / Number(p.compare_price)) * 100)
      : 0;
    return `
    <article class="watch-card group">
      <div class="watch-card-media">
        <a href="/watches/${MK.esc(p.slug)}" class="block w-full h-full">
          <img src="${MK.esc(p.image)}" alt="${MK.esc(p.name)}" loading="lazy">
        </a>
        <div class="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          ${p.badge ? `<span class="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] bg-obsidian/85 border border-gold/40 text-gold-light">${MK.esc(p.badge)}</span>` : ''}
          ${disc > 0 ? `<span class="px-2 py-0.5 text-[10px] font-mono-num bg-gold text-[#0a0907] font-semibold w-fit">−${disc}%</span>` : ''}
          ${Number(p.stock) === 0 ? `<span class="px-2 py-0.5 text-[10px] uppercase bg-red-950/90 border border-red-400/40 text-red-300 w-fit">Sold Out</span>` : ''}
        </div>
        <div class="absolute top-3 right-3 flex flex-col gap-2">
          <button type="button" data-wishlist-btn="${p.id}" onclick="MK.toggleWishlist(${p.id})" class="w-9 h-9 rounded-full bg-obsidian/80 border border-white/15 hover:border-gold/50 text-ivory flex items-center justify-center backdrop-blur-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.35-9.5-8.5C.8 9.05 2.7 5.5 6.3 5.5c2 0 3.4 1.05 4.2 2.2.8-1.15 2.2-2.2 4.2-2.2 3.6 0 5.5 3.55 3.8 7-2 4.15-9.5 8.5-9.5 8.5z" stroke-linejoin="round"/></svg>
          </button>
          <button type="button" onclick="MK.openQuickView('${MK.esc(p.slug)}')" class="w-9 h-9 rounded-full bg-obsidian/80 border border-white/15 hover:border-gold/50 text-ivory flex items-center justify-center backdrop-blur-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>
        <div class="watch-card-actions absolute inset-x-3 bottom-3">
          <button type="button" ${Number(p.stock) === 0 ? 'disabled' : ''} onclick="MK.addToCart(${p.id}, 1)" class="btn-gold w-full !py-2.5">${Number(p.stock) === 0 ? 'Out of Stock' : 'Add to Vault Bag'}</button>
        </div>
      </div>
      <div class="p-4 sm:p-5 flex-1 flex flex-col">
        <div class="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.18em] text-gold/90">
          <span class="truncate">${MK.esc(p.category)}</span>
          <span class="text-muted shrink-0">${MK.esc(p.case_diameter)}</span>
        </div>
        <a href="/watches/${MK.esc(p.slug)}" class="font-display text-[1.4rem] sm:text-2xl text-ivory hover:text-gold-light mt-1.5 leading-tight">${MK.esc(p.name)}</a>
        <p class="text-xs text-pewter mt-1 line-clamp-1">${MK.esc(p.subtitle)}</p>
        <div class="mt-auto pt-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-2 border-t border-white/5">
          <div class="flex items-baseline gap-2">
            <span class="font-mono-num text-base sm:text-lg text-gold-light font-medium">${MK.money(p.price)}</span>
            ${p.compare_price ? `<span class="font-mono-num text-[11px] sm:text-xs text-muted line-through">${MK.money(p.compare_price)}</span>` : ''}
          </div>
          <div class="flex items-center gap-1.5 text-xs text-pewter">${renderStarsMini(p.rating)}<span class="font-mono-num">(${Number(p.review_count || 0)})</span></div>
        </div>
      </div>
    </article>`;
  }

  async function applyFilters() {
    const fd = new FormData(form);
    const params = new URLSearchParams();
    for (const [k, v] of fd.entries()) {
      if (v && v !== 'All') params.set(k, v.trim());
    }
    const qs = params.toString();
    history.replaceState({}, '', `/watches${qs ? '?' + qs : ''}`);
    grid.style.opacity = '0.45';
    try {
      const { products } = await MK.api(`/api/products${qs ? '?' + qs : ''}`);
      countEl.textContent = `${products.length} ${products.length === 1 ? 'Timepiece' : 'Timepieces'}`;
      grid.innerHTML = products.length
        ? products.map(cardHtml).join('')
        : `<div class="col-span-full py-20 text-center luxury-card"><p class="font-display text-3xl text-ivory">No matching timepieces</p><p class="text-sm text-pewter mt-2">Try widening your filters.</p><button type="button" onclick="window.MKCatalog.reset()" class="btn-outline-gold mt-6">Show All Watches</button></div>`;
      MK.syncWishlistHearts();
    } catch (err) {
      MK.toast(err.message, 'error');
    } finally {
      grid.style.opacity = '1';
    }
  }

  let debounce = null;
  form.addEventListener('change', applyFilters);
  form.q?.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(applyFilters, 260);
  });

  window.MKCatalog = {
    setCategory(cat) {
      form.category.value = cat;
      applyFilters();
    },
    reset() {
      form.reset();
      form.q.value = '';
      form.category.value = 'All';
      form.movement.value = 'All';
      form.maxPrice.value = '';
      form.sort.value = 'featured';
      applyFilters();
    },
  };
})();
