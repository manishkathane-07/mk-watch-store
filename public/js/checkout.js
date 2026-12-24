(function () {
  const form = document.getElementById('checkout-form');
  const root = document.getElementById('checkout-root');
  const confirmBox = document.getElementById('order-confirmation');
  const itemsEl = document.getElementById('checkout-items');
  const totalsEl = document.getElementById('checkout-totals');
  const couponInput = document.getElementById('checkout-coupon-input');
  const applyCouponBtn = document.getElementById('apply-coupon-btn');
  if (!form || !root) return;

  let activeCoupon = '';
  let quote = null;

  async function loadQuote() {
    await MK.refreshState();
    if (!MK.cartItems.length) {
      root.innerHTML = `
        <div class="col-span-full luxury-card py-20 px-6 text-center max-w-xl mx-auto">
          <p class="font-display text-4xl text-ivory">Nothing to Checkout</p>
          <p class="text-sm text-pewter mt-3">Your shopping bag is currently empty.</p>
          <a href="/watches" class="btn-gold mt-8">Browse Collections</a>
        </div>`;
      return;
    }

    const ship = form.shippingMethod?.value || 'standard';
    const rawItems = MK.cartItems.map((i) => ({ productId: i.product_id, quantity: i.quantity }));
    quote = await MK.api('/api/cart/quote', {
      method: 'POST',
      body: { items: rawItems, shippingMethod: ship, couponCode: activeCoupon },
    });

    if (quote.couponError && activeCoupon) {
      MK.toast(quote.couponError, 'error');
      activeCoupon = '';
    }

    const shipStdLabel = document.getElementById('ship-standard-label');
    if (shipStdLabel) shipStdLabel.textContent = quote.subtotal >= 25000 ? 'Complimentary' : MK.money(499);

    itemsEl.innerHTML = quote.items
      .map(
        (i) => `
      <div class="flex items-center gap-3 pb-3 border-b border-white/5 last:border-0">
        <img src="${MK.esc(i.image)}" alt="${MK.esc(i.name)}" class="w-14 h-14 object-cover rounded-sm border border-white/10 shrink-0">
        <div class="flex-1 min-w-0">
          <p class="text-sm text-ivory truncate">${MK.esc(i.name)}</p>
          <p class="text-xs text-pewter">Qty ${i.quantity} × ${MK.money(i.price)}</p>
        </div>
        <span class="font-mono-num text-sm text-gold-light">${MK.money(i.line_total)}</span>
      </div>`
      )
      .join('');

    totalsEl.innerHTML = `
      <div class="flex justify-between text-pewter"><span>Subtotal</span><span class="font-mono-num text-ivory">${MK.money(quote.subtotal)}</span></div>
      ${quote.discount > 0 ? `<div class="flex justify-between text-emerald-300"><span>Coupon (${MK.esc(quote.appliedCoupon)})</span><span class="font-mono-num">−${MK.money(quote.discount)}</span></div>` : ''}
      <div class="flex justify-between text-pewter"><span>Shipping</span><span class="font-mono-num text-ivory">${quote.shippingFee === 0 ? 'Complimentary' : MK.money(quote.shippingFee)}</span></div>
      <div class="flex justify-between text-pewter"><span>GST (18%)</span><span class="font-mono-num text-ivory">${MK.money(quote.tax)}</span></div>
      <div class="gold-divider my-2"></div>
      <div class="flex justify-between text-base font-medium"><span class="text-ivory">Total Due</span><span class="font-mono-num text-2xl text-gold-light">${MK.money(quote.total)}</span></div>`;
  }

  form.querySelectorAll('input[name="shippingMethod"]').forEach((el) => el.addEventListener('change', loadQuote));
  form.querySelectorAll('input[name="paymentMethod"]').forEach((el) =>
    el.addEventListener('change', () => {
      document.getElementById('pay-card-fields')?.classList.toggle('hidden', el.value !== 'card' || !el.checked);
      document.getElementById('pay-upi-fields')?.classList.toggle('hidden', el.value !== 'upi' || !el.checked);
    })
  );

  applyCouponBtn?.addEventListener('click', () => {
    activeCoupon = (couponInput.value || '').trim().toUpperCase();
    loadQuote().then(() => {
      if (quote?.appliedCoupon) MK.toast(`Applied ${quote.appliedCoupon} — ${quote.couponLabel}`, 'success');
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('place-order-btn');
    btn.disabled = true;
    btn.textContent = 'Processing Order...';

    try {
      const fd = new FormData(form);
      const payload = {
        customerName: fd.get('customerName'),
        customerEmail: fd.get('customerEmail'),
        customerContact: fd.get('customerContact'),
        shippingAddress: fd.get('shippingAddress'),
        shippingMethod: fd.get('shippingMethod'),
        paymentMethod: fd.get('paymentMethod'),
        notes: fd.get('notes'),
        couponCode: activeCoupon,
        items: MK.cartItems.map((i) => ({ productId: i.product_id, quantity: i.quantity })),
      };
      const { order, message } = await MK.api('/api/orders', { method: 'POST', body: payload });
      if (!MK.user) MK.setGuestCart([]);
      await MK.refreshState();

      MK.toast(message, 'success');
      root.classList.add('hidden');
      confirmBox.classList.remove('hidden');
      confirmBox.innerHTML = `
        <div class="luxury-card p-8 sm:p-10 space-y-6">
          <div class="text-center pb-6 border-b border-white/10">
            <div class="w-14 h-14 rounded-full bg-gold/15 border border-gold/40 flex items-center justify-center text-gold-light text-2xl mx-auto mb-4">✓</div>
            <p class="text-[11px] uppercase tracking-[0.26em] text-gold-light">Order Confirmed</p>
            <h2 class="font-display text-4xl text-ivory mt-1">Thank You, ${MK.esc(order.customer_name)}</h2>
            <p class="text-sm text-pewter mt-2">Receipt Reference: <strong class="font-mono-num text-gold-light">${MK.esc(order.order_number)}</strong></p>
          </div>
          <div class="space-y-3 text-sm">
            ${order.items.map((it) => `<div class="flex justify-between"><span>${MK.esc(it.product_name)} × ${it.quantity}</span><span class="font-mono-num text-gold-light">${MK.money(it.line_total)}</span></div>`).join('')}
          </div>
          <div class="gold-divider"></div>
          <div class="grid sm:grid-cols-2 gap-4 text-xs text-pewter">
            <div><span class="text-gold-light uppercase tracking-wider block mb-1">Shipping To</span><p>${MK.esc(order.shipping_address)}</p><p class="mt-1">${MK.esc(order.customer_contact)}</p></div>
            <div class="sm:text-right"><span class="text-gold-light uppercase tracking-wider block mb-1">Total Paid</span><p class="font-mono-num text-2xl text-ivory">${MK.money(order.total)}</p><p class="mt-1">${MK.esc(order.payment_status)} · ${MK.esc(order.status)}</p></div>
          </div>
          <div class="flex flex-wrap gap-3 justify-center pt-4 no-print">
            <button type="button" onclick="window.print()" class="btn-outline-gold">Print Invoice</button>
            <a href="/account" class="btn-gold">Track Order</a>
            <a href="/watches" class="btn-ghost">Continue Shopping</a>
          </div>
        </div>`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      MK.toast(err.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Place Insured Order';
    }
  });

  loadQuote();
})();
