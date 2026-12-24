(function () {
  const loginTab = document.getElementById('tab-login');
  const regTab = document.getElementById('tab-register');
  const loginForm = document.getElementById('login-form');
  const regForm = document.getElementById('register-form');

  const params = new URLSearchParams(window.location.search);
  const nextUrl = params.get('next') || '';

  function showTab(mode) {
    const isLogin = mode === 'login';
    loginForm?.classList.toggle('hidden', !isLogin);
    regForm?.classList.toggle('hidden', isLogin);
    if (loginTab && regTab) {
      loginTab.className = isLogin
        ? 'py-2.5 text-xs uppercase tracking-[0.16em] bg-gold text-[#0b0a08] font-semibold rounded-sm'
        : 'py-2.5 text-xs uppercase tracking-[0.16em] text-pewter hover:text-ivory rounded-sm';
      regTab.className = !isLogin
        ? 'py-2.5 text-xs uppercase tracking-[0.16em] bg-gold text-[#0b0a08] font-semibold rounded-sm'
        : 'py-2.5 text-xs uppercase tracking-[0.16em] text-pewter hover:text-ivory rounded-sm';
    }
  }

  loginTab?.addEventListener('click', () => showTab('login'));
  regTab?.addEventListener('click', () => showTab('register'));

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(loginForm);
    try {
      const res = await MK.api('/api/auth/login', {
        method: 'POST',
        body: {
          email: fd.get('email'),
          password: fd.get('password'),
          guestCart: MK.getGuestCart(),
          guestWishlist: MK.getGuestWishlist(),
        },
      });
      MK.setGuestCart([]);
      MK.setGuestWishlist([]);
      MK.toast(res.message, 'success');
      setTimeout(() => {
        if (nextUrl && nextUrl.startsWith('/')) window.location.href = nextUrl;
        else if (res.user.role === 'admin') window.location.href = '/admin';
        else window.location.reload();
      }, 400);
    } catch (err) {
      MK.toast(err.message, 'error');
    }
  });

  regForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(regForm);
    try {
      const res = await MK.api('/api/auth/register', {
        method: 'POST',
        body: {
          ...Object.fromEntries(fd.entries()),
          guestCart: MK.getGuestCart(),
          guestWishlist: MK.getGuestWishlist(),
        },
      });
      MK.setGuestCart([]);
      MK.setGuestWishlist([]);
      MK.toast(res.message, 'success');
      setTimeout(() => {
        window.location.href = nextUrl && nextUrl.startsWith('/') ? nextUrl : '/account';
      }, 400);
    } catch (err) {
      MK.toast(err.message, 'error');
    }
  });

  // Logged-in account controls
  document.getElementById('logout-btn')?.addEventListener('click', async () => {
    await MK.api('/api/auth/logout', { method: 'POST' });
    window.location.href = '/';
  });

  document.getElementById('profile-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await MK.api('/api/auth/profile', { method: 'PUT', body: Object.fromEntries(fd.entries()) });
      MK.toast(res.message, 'success');
    } catch (err) {
      MK.toast(err.message, 'error');
    }
  });

  document.getElementById('password-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await MK.api('/api/auth/password', { method: 'PUT', body: Object.fromEntries(fd.entries()) });
      MK.toast(res.message, 'success');
      e.target.reset();
    } catch (err) {
      MK.toast(err.message, 'error');
    }
  });

  const ordersList = document.getElementById('account-orders-list');
  async function loadOrders() {
    if (!ordersList) return;
    try {
      const { orders } = await MK.api('/api/orders/my');
      if (!orders.length) {
        ordersList.innerHTML = `<div class="text-center py-12 border border-dashed border-white/10 rounded-sm"><p class="text-sm text-pewter">You have not placed any orders yet.</p><a href="/watches" class="btn-outline-gold mt-4 !py-2">Explore Watches</a></div>`;
        return;
      }
      ordersList.innerHTML = orders
        .map((o) => {
          const stClass = `status-${String(o.status || 'pending').toLowerCase()}`;
          const canCancel = o.status === 'Pending' || o.status === 'Confirmed';
          return `
          <article class="border border-white/10 rounded-sm p-5 bg-white/[0.015] space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/5">
              <div>
                <p class="font-mono-num text-sm text-gold-light">${MK.esc(o.order_number)}</p>
                <p class="text-[11px] text-muted">${MK.esc(String(o.created_at).slice(0, 10))} · ${MK.esc(o.payment_method.toUpperCase())}</p>
              </div>
              <span class="status-pill ${stClass}">${MK.esc(o.status)}</span>
            </div>
            <div class="space-y-2 text-xs">
              ${o.items
                .map(
                  (it) => `
                <div class="flex items-center justify-between gap-2">
                  <a href="/watches/${MK.esc(it.product_slug)}" class="text-ivory hover:text-gold-light">${MK.esc(it.product_name)} × ${it.quantity}</a>
                  <span class="font-mono-num text-pewter">${MK.money(it.line_total)}</span>
                </div>`
                )
                .join('')}
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/5 text-xs">
              <span class="font-mono-num text-base text-gold-light">Total: ${MK.money(o.total)}</span>
              ${canCancel ? `<button type="button" onclick="window.cancelMyOrder('${MK.esc(o.order_number)}')" class="text-red-300 hover:text-red-200 underline">Cancel Order</button>` : ''}
            </div>
          </article>`;
        })
        .join('');
    } catch (err) {
      ordersList.innerHTML = `<p class="text-sm text-red-400">${MK.esc(err.message)}</p>`;
    }
  }

  window.cancelMyOrder = async (orderNumber) => {
    if (!confirm(`Cancel order ${orderNumber}?`)) return;
    try {
      const res = await MK.api(`/api/orders/${encodeURIComponent(orderNumber)}/cancel`, { method: 'POST' });
      MK.toast(res.message, 'success');
      loadOrders();
    } catch (err) {
      MK.toast(err.message, 'error');
    }
  };

  loadOrders();
})();
