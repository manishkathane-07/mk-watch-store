(function () {
  const root = document.getElementById('wishlist-page-root');
  if (!root) return;

  async function render() {
    await MK.refreshState();
    let items = [];
    try {
      if (MK.user) {
        const res = await MK.api('/api/wishlist');
        items = res.items || [];
      } else {
        const ids = MK.getGuestWishlist();
        if (ids.length) {
          const allRes = await MK.api('/api/products');
          items = (allRes.products || []).filter((p) => ids.includes(Number(p.id)));
        }
      }
    } catch (err) {
      MK.toast(err.message, 'error');
    }

    if (!items.length) {
      root.innerHTML = `
        <div class="luxury-card py-20 px-6 text-center max-w-xl mx-auto">
          <p class="font-display text-4xl text-ivory">No Saved Timepieces Yet</p>
          <p class="text-sm text-pewter mt-3">Tap the heart icon on any watch to curate your personal collector wishlist.</p>
          <a href="/watches" class="btn-gold mt-8">Browse Collections</a>
        </div>`;
      return;
    }

    root.innerHTML = `
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
        ${items
          .map(
            (p) => `
          <article class="luxury-card overflow-hidden flex flex-col">
            <a href="/watches/${MK.esc(p.slug)}" class="aspect-square bg-[#0c0c10] overflow-hidden">
              <img src="${MK.esc(p.image)}" alt="${MK.esc(p.name)}" class="w-full h-full object-cover hover:scale-105 transition-transform duration-700">
            </a>
            <div class="p-5 flex-1 flex flex-col">
              <span class="text-[10px] uppercase tracking-[0.2em] text-gold-light">${MK.esc(p.category)} · ${MK.esc(p.case_diameter)}</span>
              <a href="/watches/${MK.esc(p.slug)}" class="font-display text-2xl text-ivory hover:text-gold-light mt-1">${MK.esc(p.name)}</a>
              <span class="font-mono-num text-lg text-gold-light mt-2">${MK.money(p.price)}</span>
              <div class="grid grid-cols-2 gap-2.5 mt-5 pt-4 border-t border-white/5">
                <button type="button" onclick="MK.addToCart(${p.id}, 1)" class="btn-gold !py-2.5 !px-3">Move to Bag</button>
                <button type="button" onclick="MK.toggleWishlist(${p.id})" class="btn-ghost !py-2.5 !px-3">Remove</button>
              </div>
            </div>
          </article>`
          )
          .join('')}
      </div>`;
  }

  window.addEventListener('mk:wishlist-updated', render);
  render();
})();
