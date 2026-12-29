/* =====================================================================
   MK HOROLOGY — Shared Client Engine
   Auth state, SQLite/Guest Cart & Wishlist Sync, Search, Quick View,
   GDPR Cookie Consent, Toasts, Scroll Animations
   ===================================================================== */

(function () {
  const BOOT = window.__MK_BOOT__ || { user: null, currencySymbol: '₹', freeShippingThreshold: 25000, policyVersion: '2026.2' };
  const GUEST_CART_KEY = 'mk_guest_cart_v1';
  const GUEST_WISH_KEY = 'mk_guest_wish_v1';
  const COOKIE_KEY = 'mk_cookie_consent_v1';

  const MK = {
    user: BOOT.user || null,
    wishlistIds: new Set(),
    cartItems: [],
    cartCount: 0,
    cartSubtotal: 0,

    esc(val) {
      return String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    money(val) {
      const n = Number(val || 0);
      return (
        (BOOT.currencySymbol || '₹') +
        n.toLocaleString('en-IN', {
          minimumFractionDigits: n % 1 === 0 ? 0 : 2,
          maximumFractionDigits: 2,
        })
      );
    },

    toast(message, type = 'info') {
      const container = document.getElementById('toast-container');
      if (!container) return;
      const el = document.createElement('div');
      const border =
        type === 'error'
          ? 'border-red-400/50 bg-[#1a1012]'
          : type === 'success'
            ? 'border-gold/55 bg-[#12110d]'
            : 'border-white/20 bg-[#121216]';
      const icon = type === 'error' ? '!' : type === 'success' ? '✓' : 'i';
      const iconColor = type === 'error' ? 'text-red-400' : 'text-gold-light';
      el.className = `mk-toast pointer-events-auto border ${border} text-ivory px-4 py-3 rounded-sm shadow-2xl flex items-center gap-3 text-sm backdrop-blur-md`;
      el.innerHTML = `<span class="w-5 h-5 rounded-full border border-current ${iconColor} flex items-center justify-center text-[11px] font-bold shrink-0">${icon}</span><span class="flex-1 leading-snug">${MK.esc(message)}</span>`;
      container.appendChild(el);
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(8px)';
        el.style.transition = 'all 0.25s ease';
        setTimeout(() => el.remove(), 260);
      }, 3600);
    },

    async api(url, options = {}) {
      const cfg = {
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        ...options,
      };
      if (cfg.body && typeof cfg.body === 'object') {
        cfg.body = JSON.stringify(cfg.body);
      }
      const res = await fetch(url, cfg);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error(data.error || `Request failed (${res.status})`);
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    },

    getGuestCart() {
      try {
        return JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
      } catch {
        return [];
      }
    },

    setGuestCart(items) {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    },

    getGuestWishlist() {
      try {
        return JSON.parse(localStorage.getItem(GUEST_WISH_KEY) || '[]');
      } catch {
        return [];
      }
    },

    setGuestWishlist(ids) {
      localStorage.setItem(GUEST_WISH_KEY, JSON.stringify([...new Set(ids.map(Number))]));
    },

    async refreshState() {
      try {
        const me = await MK.api('/api/auth/me');
        MK.user = me.user;
        if (MK.user) {
          MK.wishlistIds = new Set((me.wishlistIds || []).map(Number));
          const cart = await MK.api('/api/cart');
          MK.cartItems = cart.items || [];
          MK.cartCount = cart.count || 0;
          MK.cartSubtotal = cart.subtotal || 0;
        } else {
          MK.wishlistIds = new Set(MK.getGuestWishlist().map(Number));
          const guest = MK.getGuestCart();
          if (guest.length) {
            const q = await MK.api('/api/cart/quote', { method: 'POST', body: { items: guest } });
            MK.cartItems = q.items || [];
            MK.cartCount = q.count || 0;
            MK.cartSubtotal = q.subtotal || 0;
          } else {
            MK.cartItems = [];
            MK.cartCount = 0;
            MK.cartSubtotal = 0;
          }
        }
        MK.updateBadges();
        MK.syncWishlistHearts();
      } catch (e) {
        console.warn('State sync skipped:', e.message);
      }
    },

    updateBadges() {
      const cartBadge = document.getElementById('nav-cart-badge');
      if (cartBadge) {
        cartBadge.textContent = String(MK.cartCount);
        cartBadge.classList.toggle('hidden', MK.cartCount <= 0);
      }
      const wishBadge = document.getElementById('nav-wishlist-badge');
      if (wishBadge) {
        wishBadge.textContent = String(MK.wishlistIds.size);
        wishBadge.classList.toggle('hidden', MK.wishlistIds.size <= 0);
      }
      const sub = document.getElementById('drawer-bag-subtitle');
      if (sub) {
        sub.textContent = `${MK.cartCount} ${MK.cartCount === 1 ? 'timepiece' : 'timepieces'} selected`;
      }
      const subtotalEl = document.getElementById('drawer-cart-subtotal');
      if (subtotalEl) {
        subtotalEl.textContent = MK.money(MK.cartSubtotal);
      }
    },

    syncWishlistHearts() {
      document.querySelectorAll('[data-wishlist-btn]').forEach((btn) => {
        const pid = Number(btn.getAttribute('data-wishlist-btn'));
        const active = MK.wishlistIds.has(pid);
        btn.classList.toggle('text-gold-light', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        const svg = btn.querySelector('svg');
        if (svg) svg.setAttribute('fill', active ? 'currentColor' : 'none');
      });
    },

    async addToCart(productId, quantity = 1, openDrawer = true) {
      const pid = Number(productId);
      const qty = Math.max(1, Number(quantity || 1));
      try {
        if (MK.user) {
          const data = await MK.api('/api/cart', {
            method: 'POST',
            body: { productId: pid, quantity: qty },
          });
          MK.cartItems = data.items || [];
          MK.cartCount = data.count || 0;
          MK.cartSubtotal = data.subtotal || 0;
          MK.updateBadges();
          MK.toast(data.message || 'Added to your bag.', 'success');
        } else {
          const guest = MK.getGuestCart();
          const idx = guest.findIndex((i) => Number(i.productId) === pid);
          if (idx >= 0) guest[idx].quantity = Math.min(20, Number(guest[idx].quantity) + qty);
          else guest.push({ productId: pid, quantity: qty });
          MK.setGuestCart(guest);
          await MK.refreshState();
          MK.toast('Timepiece added to your vault bag.', 'success');
        }
        MK.renderCartDrawer();
        if (openDrawer) MK.openCartDrawer();
      } catch (err) {
        MK.toast(err.message || 'Could not add item.', 'error');
      }
    },

    async updateCartQty(productId, quantity) {
      const pid = Number(productId);
      const qty = Number(quantity);
      try {
        if (MK.user) {
          const data = await MK.api(`/api/cart/${pid}`, { method: 'PUT', body: { quantity: qty } });
          MK.cartItems = data.items || [];
          MK.cartCount = data.count || 0;
          MK.cartSubtotal = data.subtotal || 0;
          MK.updateBadges();
        } else {
          let guest = MK.getGuestCart();
          if (qty <= 0) guest = guest.filter((i) => Number(i.productId) !== pid);
          else {
            const idx = guest.findIndex((i) => Number(i.productId) === pid);
            if (idx >= 0) guest[idx].quantity = qty;
          }
          MK.setGuestCart(guest);
          await MK.refreshState();
        }
        MK.renderCartDrawer();
        window.dispatchEvent(new CustomEvent('mk:cart-updated'));
      } catch (err) {
        MK.toast(err.message || 'Could not update bag.', 'error');
      }
    },

    async toggleWishlist(productId) {
      const pid = Number(productId);
      try {
        if (MK.user) {
          const data = await MK.api('/api/wishlist/toggle', { method: 'POST', body: { productId: pid } });
          MK.wishlistIds = new Set((data.wishlistIds || []).map(Number));
          MK.toast(data.message, 'success');
        } else {
          const ids = MK.getGuestWishlist();
          if (ids.includes(pid)) {
            MK.setGuestWishlist(ids.filter((id) => id !== pid));
            MK.wishlistIds.delete(pid);
            MK.toast('Removed from wishlist.');
          } else {
            ids.push(pid);
            MK.setGuestWishlist(ids);
            MK.wishlistIds.add(pid);
            MK.toast('Saved to wishlist.', 'success');
          }
        }
        MK.updateBadges();
        MK.syncWishlistHearts();
        window.dispatchEvent(new CustomEvent('mk:wishlist-updated'));
      } catch (err) {
        MK.toast(err.message || 'Wishlist update failed.', 'error');
      }
    },

    renderCartDrawer() {
      const list = document.getElementById('drawer-cart-items');
      if (!list) return;
      if (!MK.cartItems.length) {
        list.innerHTML = `
          <div class="h-full flex flex-col items-center justify-center text-center py-16 px-4">
            <div class="w-16 h-16 rounded-full border border-gold/25 flex items-center justify-center text-gold/60 mb-4">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="1.3" viewBox="0 0 24 24"><path d="M6 7h12l1.2 13H4.8L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>
            </div>
            <p class="font-display text-2xl text-ivory">Your bag is empty</p>
            <p class="text-xs text-pewter mt-2 max-w-[230px]">Explore our curated mechanical chronographs, divers, and dress editions.</p>
            <a href="/watches" onclick="MK.closeCartDrawer()" class="btn-outline-gold mt-6 !py-2.5">Explore Collections</a>
          </div>`;
        return;
      }

      list.innerHTML = MK.cartItems
        .map(
          (item) => `
        <div class="flex gap-3.5 pb-4 border-b border-white/5">
          <a href="/watches/${MK.esc(item.slug)}" class="w-20 h-20 rounded-sm overflow-hidden bg-[#15151a] border border-white/10 shrink-0">
            <img src="${MK.esc(item.image)}" alt="${MK.esc(item.name)}" class="w-full h-full object-cover">
          </a>
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-2">
              <a href="/watches/${MK.esc(item.slug)}" class="text-sm font-medium text-ivory hover:text-gold-light truncate">${MK.esc(item.name)}</a>
              <button type="button" onclick="MK.updateCartQty(${item.product_id}, 0)" class="text-muted hover:text-red-400 text-xs" title="Remove">✕</button>
            </div>
            <p class="text-[11px] text-pewter truncate mt-0.5">${MK.esc(item.category)} · ${MK.esc(item.sku)}</p>
            <div class="flex items-center justify-between mt-3">
              <div class="inline-flex items-center border border-white/15 rounded-sm">
                <button type="button" onclick="MK.updateCartQty(${item.product_id}, ${item.quantity - 1})" class="px-2.5 py-0.5 text-pewter hover:text-white">−</button>
                <span class="px-2 text-xs font-mono-num">${item.quantity}</span>
                <button type="button" onclick="MK.updateCartQty(${item.product_id}, ${item.quantity + 1})" class="px-2.5 py-0.5 text-pewter hover:text-white">+</button>
              </div>
              <span class="text-sm font-mono-num text-gold-light">${MK.money(item.line_total)}</span>
            </div>
          </div>
        </div>`
        )
        .join('');
    },

    openCartDrawer() {
      MK.renderCartDrawer();
      document.getElementById('cart-drawer')?.classList.add('open');
      document.getElementById('cart-drawer-backdrop')?.classList.add('open');
    },
    closeCartDrawer() {
      document.getElementById('cart-drawer')?.classList.remove('open');
      document.getElementById('cart-drawer-backdrop')?.classList.remove('open');
    },

    toggleMobileMenu(force) {
      const panel = document.getElementById('mobile-menu');
      const back = document.getElementById('mobile-menu-backdrop');
      if (!panel) return;
      const shouldOpen = force !== undefined ? force : !panel.classList.contains('open');
      panel.classList.toggle('open', shouldOpen);
      back?.classList.toggle('open', shouldOpen);
    },

    openSearch() {
      const m = document.getElementById('search-modal');
      m?.classList.add('open');
      setTimeout(() => document.getElementById('global-search-input')?.focus(), 80);
    },
    closeSearch() {
      document.getElementById('search-modal')?.classList.remove('open');
    },
    handleSearchSubmit(e) {
      e.preventDefault();
      const q = document.getElementById('global-search-input')?.value.trim() || '';
      window.location.href = `/watches${q ? '?q=' + encodeURIComponent(q) : ''}`;
    },

    async openQuickView(slug) {
      const modal = document.getElementById('quickview-modal');
      const body = document.getElementById('quickview-content');
      if (!modal || !body) return;
      body.innerHTML = `<div class="col-span-2 p-16 text-center text-pewter text-sm">Loading timepiece details...</div>`;
      modal.classList.add('open');
      try {
        const { product } = await MK.api(`/api/products/${encodeURIComponent(slug)}`);
        body.innerHTML = `
          <div class="bg-[#0b0b0e] aspect-[4/3] md:aspect-auto flex items-center justify-center overflow-hidden">
            <img src="${MK.esc(product.image)}" alt="${MK.esc(product.name)}" class="w-full h-full object-cover">
          </div>
          <div class="p-5 sm:p-7 flex flex-col justify-between gap-4 sm:gap-5">
            <div>
              <p class="text-[11px] uppercase tracking-[0.22em] text-gold-light">${MK.esc(product.collection)}</p>
              <h3 class="font-display text-3xl text-ivory mt-1">${MK.esc(product.name)}</h3>
              <p class="text-xs text-pewter mt-1">${MK.esc(product.subtitle)}</p>
              <div class="flex items-baseline gap-3 mt-4">
                <span class="font-mono-num text-2xl text-gold-light">${MK.money(product.price)}</span>
                ${product.compare_price ? `<span class="font-mono-num text-sm text-muted line-through">${MK.money(product.compare_price)}</span>` : ''}
              </div>
              <p class="text-sm text-[#cfcac0] leading-relaxed mt-4">${MK.esc(product.description)}</p>
              <div class="grid grid-cols-2 gap-2.5 mt-5 text-xs">
                <div class="border border-white/10 p-2.5 rounded-sm"><span class="text-muted block">Diameter</span><span class="text-ivory">${MK.esc(product.case_diameter)}</span></div>
                <div class="border border-white/10 p-2.5 rounded-sm"><span class="text-muted block">Movement</span><span class="text-ivory">${MK.esc(product.movement)}</span></div>
                <div class="border border-white/10 p-2.5 rounded-sm"><span class="text-muted block">Water Resist</span><span class="text-ivory">${MK.esc(product.water_resistance)}</span></div>
                <div class="border border-white/10 p-2.5 rounded-sm"><span class="text-muted block">Reserve</span><span class="text-ivory">${MK.esc(product.power_reserve)}</span></div>
              </div>
            </div>
            <div class="flex flex-col sm:flex-row gap-2.5">
              <button type="button" onclick="MK.addToCart(${product.id}, 1); MK.closeQuickView()" class="btn-gold flex-1">Add to Bag</button>
              <a href="/watches/${MK.esc(product.slug)}" class="btn-outline-gold flex-1">Full Specs</a>
            </div>
          </div>`;
      } catch (err) {
        body.innerHTML = `<div class="col-span-2 p-12 text-center text-red-400 text-sm">${MK.esc(err.message)}</div>`;
      }
    },
    closeQuickView() {
      document.getElementById('quickview-modal')?.classList.remove('open');
    },

    async submitNewsletter(e, source = 'footer') {
      e.preventDefault();
      const form = e.target;
      const email = form.email?.value.trim();
      if (!email) return;
      try {
        const res = await MK.api('/api/newsletter', { method: 'POST', body: { email, source } });
        MK.toast(res.message, 'success');
        form.reset();
      } catch (err) {
        MK.toast(err.message, 'error');
      }
    },

    // Cookie Consent & GDPR Preferences
    getStoredConsent() {
      try {
        return JSON.parse(localStorage.getItem(COOKIE_KEY) || 'null');
      } catch {
        return null;
      }
    },

    initCookieConsent() {
      const existing = MK.getStoredConsent();
      if (!existing || existing.version !== BOOT.policyVersion) {
        setTimeout(() => {
          document.getElementById('cookie-banner')?.classList.remove('hidden');
        }, 700);
      }
    },

    openCookieModal() {
      const existing = MK.getStoredConsent();
      if (existing) {
        const p = document.getElementById('cookie-pref-toggle');
        const a = document.getElementById('cookie-analytics-toggle');
        const m = document.getElementById('cookie-marketing-toggle');
        if (p) p.checked = Boolean(existing.preferences);
        if (a) a.checked = Boolean(existing.analytics);
        if (m) m.checked = Boolean(existing.marketing);
      }
      document.getElementById('cookie-modal')?.classList.add('open');
    },

    closeCookieModal() {
      document.getElementById('cookie-modal')?.classList.remove('open');
    },

    saveCookieFromModal() {
      const preferences = Boolean(document.getElementById('cookie-pref-toggle')?.checked);
      const analytics = Boolean(document.getElementById('cookie-analytics-toggle')?.checked);
      const marketing = Boolean(document.getElementById('cookie-marketing-toggle')?.checked);
      MK.saveCookieConsent({ preferences, analytics, marketing });
    },

    async saveCookieConsent(choices) {
      const record = {
        id: (MK.getStoredConsent() || {}).id || `mkc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        necessary: true,
        preferences: Boolean(choices.preferences),
        analytics: Boolean(choices.analytics),
        marketing: Boolean(choices.marketing),
        version: BOOT.policyVersion,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(COOKIE_KEY, JSON.stringify(record));
      document.getElementById('cookie-banner')?.classList.add('hidden');
      MK.closeCookieModal();
      try {
        await MK.api('/api/consent', {
          method: 'POST',
          body: { consentId: record.id, ...record },
        });
      } catch (_) {}
      MK.toast('Cookie preferences saved.', 'success');
    },
  };

  window.MK = MK;

  // Live search debounce
  let searchTimer = null;
  document.addEventListener('DOMContentLoaded', () => {
    MK.refreshState();
    MK.initCookieConsent();

    // Header scroll & progress bar
    const header = document.getElementById('site-header');
    const bar = document.getElementById('scroll-progress');
    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY;
        header?.classList.toggle('scrolled', y > 24);
        if (bar) {
          const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          bar.style.width = `${Math.min(100, (y / max) * 100)}%`;
        }
      },
      { passive: true }
    );

    // Reveal animations
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

    // Escape key closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        MK.closeSearch();
        MK.closeCartDrawer();
        MK.closeQuickView();
        MK.closeCookieModal();
        MK.toggleMobileMenu(false);
      }
    });

    // Global live search
    const input = document.getElementById('global-search-input');
    const resBox = document.getElementById('search-live-results');
    if (input && resBox) {
      input.addEventListener('input', () => {
        clearTimeout(searchTimer);
        const q = input.value.trim();
        if (!q) {
          resBox.innerHTML = '';
          return;
        }
        searchTimer = setTimeout(async () => {
          try {
            const { products } = await MK.api(`/api/products?q=${encodeURIComponent(q)}`);
            if (!products.length) {
              resBox.innerHTML = `<p class="text-sm text-pewter py-4 text-center">No timepieces matched "${MK.esc(q)}".</p>`;
              return;
            }
            resBox.innerHTML = products
              .slice(0, 5)
              .map(
                (p) => `
              <a href="/watches/${MK.esc(p.slug)}" class="flex items-center gap-3.5 p-2.5 rounded-sm bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 transition-colors">
                <img src="${MK.esc(p.image)}" alt="${MK.esc(p.name)}" class="w-14 h-14 object-cover rounded-sm shrink-0">
                <div class="flex-1 min-w-0">
                  <p class="text-sm text-ivory font-medium truncate">${MK.esc(p.name)}</p>
                  <p class="text-xs text-pewter truncate">${MK.esc(p.category)} · ${MK.esc(p.movement)}</p>
                </div>
                <span class="font-mono-num text-sm text-gold-light">${MK.money(p.price)}</span>
              </a>`
              )
              .join('');
          } catch (_) {}
        }, 220);
      });
    }

    // Animated counters
    const counterIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.getAttribute('data-count') || 0);
          const suffix = el.getAttribute('data-suffix') || '';
          const start = performance.now();
          const dur = 1100;
          function tick(now) {
            const p = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = `${Math.round(target * eased)}${suffix}`;
            if (p < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
          counterIO.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    document.querySelectorAll('[data-count]').forEach((el) => counterIO.observe(el));
  });
})();
