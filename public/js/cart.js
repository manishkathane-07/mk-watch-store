(function () {
  const root = document.getElementById('cart-page-root');
  if (!root) return;

  async function render() {
    await MK.refreshState();
    const items = MK.cartItems;
    if (!items.length) {
      root.innerHTML = `
        <div class="luxury-card py-20 px-6 text-center max-w-xl mx-auto">
          <p class="font-display text-4xl text-ivory">Your Vault Bag Is Empty</p>
          <p class="text-sm text-pewter mt-3">Discover our hand-regulated mechanical chronographs, divers, and dress silhouettes.</p>
          <a href="/watches" class="btn-gold mt-8">Explore Collections</a>
        </div>`;
      return;
    }

    const freeShipRemaining = Math.max(0, 25000 - MK.cartSubtotal);
    const shipping = freeShipRemaining === 0 ? 0 : 499;
    const tax = Math.round(MK.cartSubtotal * 0.18 * 100) / 100;
    const total = MK.cartSubtotal + shipping + tax;

    root.innerHTML = `
      <div class="grid lg:grid-cols-12 gap-10">
        <div class="lg:col-span-8 space-y-4">
          ${items
            .map(
              (item) => `
            <div class="luxury-card p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center">
              <a href="/watches/${MK.esc(item.slug)}" class="w-24 h-24 rounded-sm overflow-hidden border border-white/10 shrink-0 bg-[#0d0d11]">
                <img src="${MK.esc(item.image)}" alt="${MK.esc(item.name)}" class="w-full h-full object-cover">
              </a>
              <div class="flex-1 min-w-0">
                <p class="text-[10px] uppercase tracking-[0.2em] text-gold-light">${MK.esc(item.category)} · ${MK.esc(item.sku)}</p>
                <a href="/watches/${MK.esc(item.slug)}" class="font-display text-2xl text-ivory hover:text-gold-light">${MK.esc(item.name)}</a>
                <p class="text-xs text-pewter mt-0.5">${MK.money(item.price)} each</p>
              </div>
              <div class="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <div class="inline-flex items-center border border-white/15 rounded-sm">
                  <button type="button" onclick="MK.updateCartQty(${item.product_id}, ${item.quantity - 1})" class="px-3 py-1.5 text-pewter hover:text-white">−</button>
                  <span class="px-3 text-sm font-mono-num">${item.quantity}</span>
                  <button type="button" onclick="MK.updateCartQty(${item.product_id}, ${item.quantity + 1})" class="px-3 py-1.5 text-pewter hover:text-white">+</button>
                </div>
                <span class="font-mono-num text-lg text-gold-light w-24 text-right">${MK.money(item.line_total)}</span>
                <button type="button" onclick="MK.updateCartQty(${item.product_id}, 0)" class="text-muted hover:text-red-400 text-sm" title="Remove">✕</button>
              </div>
            </div>`
            )
            .join('')}
        </div>

        <aside class="lg:col-span-4">
          <div class="luxury-card p-6 sm:p-7 space-y-4 sticky top-28">
            <h2 class="font-display text-2xl text-ivory border-b border-white/10 pb-3">Bag Summary</h2>
            <p class="text-xs ${freeShipRemaining === 0 ? 'text-emerald-300' : 'text-gold-light'}">
              ${freeShipRemaining === 0 ? '✓ You have unlocked complimentary insured pan-India shipping.' : `Add ${MK.money(freeShipRemaining)} more for complimentary insured pan-India shipping.`}
            </p>
            <div class="space-y-2.5 text-sm pt-2">
              <div class="flex justify-between text-pewter"><span>Subtotal</span><span class="font-mono-num text-ivory">${MK.money(MK.cartSubtotal)}</span></div>
              <div class="flex justify-between text-pewter"><span>Estimated Shipping</span><span class="font-mono-num text-ivory">${shipping === 0 ? 'Complimentary' : MK.money(shipping)}</span></div>
              <div class="flex justify-between text-pewter"><span>GST (18%)</span><span class="font-mono-num text-ivory">${MK.money(tax)}</span></div>
              <div class="gold-divider my-2"></div>
              <div class="flex justify-between text-base font-medium"><span class="text-ivory">Estimated Total</span><span class="font-mono-num text-xl text-gold-light">${MK.money(total)}</span></div>
            </div>
            <p class="text-[11px] text-muted">Apply privilege coupons (<code>MK10</code>, <code>LUXURY15</code>, <code>WELCOME5000</code>) at checkout.</p>
            <a href="/checkout" class="btn-gold w-full !py-3.5">Proceed to Checkout</a>
            <a href="/watches" class="btn-ghost w-full">Continue Shopping</a>
          </div>
        </aside>
      </div>`;
  }

  window.addEventListener('mk:cart-updated', render);
  render();
})();
