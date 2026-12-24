(function () {
  const tabs = document.querySelectorAll('[data-admin-tab]');
  if (!tabs.length) return;

  let cachedProducts = [];
  let cachedOrders = [];

  function switchTab(name) {
    tabs.forEach((btn) => {
      const active = btn.getAttribute('data-admin-tab') === name;
      btn.className = active
        ? 'px-4 py-2 text-xs uppercase tracking-[0.16em] rounded-sm border bg-gold text-[#0b0a08] border-gold font-semibold transition-colors'
        : 'px-4 py-2 text-xs uppercase tracking-[0.16em] rounded-sm border border-white/10 text-pewter hover:text-ivory hover:border-gold/40 transition-colors';
    });
    ['overview', 'products', 'orders', 'users', 'blogs', 'inbox'].forEach((id) => {
      document.getElementById(`admin-panel-${id}`)?.classList.toggle('hidden', id !== name);
    });

    if (name === 'overview') loadOverview();
    if (name === 'products') loadProducts();
    if (name === 'orders') loadOrders();
    if (name === 'users') loadUsers();
    if (name === 'blogs') loadBlogs();
    if (name === 'inbox') loadInbox();
  }

  tabs.forEach((btn) => btn.addEventListener('click', () => switchTab(btn.getAttribute('data-admin-tab'))));

  async function loadOverview() {
    const panel = document.getElementById('admin-panel-overview');
    const data = await MK.api('/api/admin/dashboard');
    const k = data.kpis;
    const maxRev = Math.max(1, ...data.categoryRevenue.map((c) => Number(c.revenue)));

    panel.innerHTML = `
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        ${[
          ['Total Revenue', MK.money(k.revenue), 'Excl. cancelled orders'],
          ['Total Orders', k.orders, `${k.pendingOrders} active / pending`],
          ['Registered Users', k.users, `${k.subscribers} newsletter subs`],
          ['Active Watches', k.products, `${k.lowStock} low stock alerts`],
        ]
          .map(
            ([label, val, sub]) => `
          <div class="luxury-card p-6">
            <p class="text-[10px] uppercase tracking-[0.2em] text-gold-light">${label}</p>
            <p class="font-display text-4xl text-ivory mt-2">${val}</p>
            <p class="text-xs text-pewter mt-1">${sub}</p>
          </div>`
          )
          .join('')}
      </div>

      <div class="grid lg:grid-cols-12 gap-6">
        <div class="lg:col-span-7 luxury-card p-6">
          <h2 class="font-display text-2xl text-ivory mb-5">Revenue by Collection Category</h2>
          <div class="space-y-3.5">
            ${data.categoryRevenue
              .map((c) => {
                const pct = Math.max(3, Math.round((Number(c.revenue) / maxRev) * 100));
                return `
                <div>
                  <div class="flex justify-between text-xs mb-1">
                    <span class="text-ivory">${MK.esc(c.category)}</span>
                    <span class="font-mono-num text-gold-light">${MK.money(c.revenue)} (${c.units} sold)</span>
                  </div>
                  <div class="h-2.5 bg-white/5 rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-[#9d7939] to-[#f1dbb0] rounded-full transition-all duration-700" style="width:${pct}%"></div>
                  </div>
                </div>`;
              })
              .join('')}
          </div>
        </div>

        <div class="lg:col-span-5 luxury-card p-6">
          <h2 class="font-display text-2xl text-ivory mb-4">Inventory &amp; SEO Pulse</h2>
          <div class="space-y-2.5 text-sm">
            <div class="flex justify-between py-2 border-b border-white/5"><span class="text-pewter">SEO Blog Articles</span><span class="font-mono-num text-emerald-300">${k.blogs} Live</span></div>
            <div class="flex justify-between py-2 border-b border-white/5"><span class="text-pewter">Unread Concierge Inquiries</span><span class="font-mono-num text-gold-light">${k.unreadMessages}</span></div>
            <div class="flex justify-between py-2 border-b border-white/5"><span class="text-pewter">Low Stock (≤ 8 units)</span><span class="font-mono-num ${k.lowStock ? 'text-amber-300' : 'text-emerald-300'}">${k.lowStock} SKUs</span></div>
          </div>
          <h3 class="text-xs uppercase tracking-[0.18em] text-gold-light mt-6 mb-3">Low Stock Watchlist</h3>
          <div class="space-y-2">
            ${data.lowStockProducts
              .map(
                (p) => `
              <div class="flex items-center justify-between text-xs p-2 bg-white/[0.02] rounded-sm">
                <span class="truncate text-ivory">${MK.esc(p.name)}</span>
                <span class="font-mono-num ${p.stock <= 7 ? 'text-amber-300' : 'text-pewter'}">${p.stock} left</span>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="luxury-card p-6 overflow-x-auto">
        <div class="flex items-center justify-between mb-4">
          <h2 class="font-display text-2xl text-ivory">Recent Orders</h2>
          <button type="button" onclick="window.MKAdmin.goTab('orders')" class="text-xs text-gold-light uppercase tracking-wider hover:underline">Manage All →</button>
        </div>
        <table class="w-full text-sm min-w-[640px]">
          <thead class="text-[10px] uppercase tracking-[0.18em] text-muted border-b border-white/10">
            <tr><th class="text-left py-2">Order</th><th class="text-left py-2">Client</th><th class="text-left py-2">Status</th><th class="text-right py-2">Total</th></tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            ${data.recentOrders
              .map(
                (o) => `
              <tr>
                <td class="py-3 font-mono-num text-gold-light text-xs">${MK.esc(o.order_number)}</td>
                <td class="py-3 text-ivory">${MK.esc(o.customer_name)}<span class="block text-xs text-muted">${MK.esc(o.customer_email)}</span></td>
                <td class="py-3"><span class="status-pill status-${String(o.status).toLowerCase()}">${MK.esc(o.status)}</span></td>
                <td class="py-3 text-right font-mono-num text-ivory">${MK.money(o.total)}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  async function loadProducts() {
    const panel = document.getElementById('admin-panel-products');
    const { products } = await MK.api('/api/admin/products');
    cachedProducts = products;
    panel.innerHTML = `
      <div class="flex justify-between items-center">
        <h2 class="font-display text-3xl text-ivory">Timepiece Inventory (${products.length})</h2>
        <button type="button" onclick="window.MKAdmin.openProductModal()" class="btn-gold !py-2">+ New Watch</button>
      </div>
      <div class="luxury-card overflow-x-auto">
        <table class="w-full text-sm min-w-[760px]">
          <thead class="text-[10px] uppercase tracking-[0.18em] text-muted border-b border-white/10 bg-white/[0.02]">
            <tr><th class="text-left p-4">Watch</th><th class="text-left p-4">Category</th><th class="text-right p-4">Price</th><th class="text-right p-4">Stock</th><th class="text-right p-4">Actions</th></tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            ${products
              .map(
                (p) => `
              <tr>
                <td class="p-4">
                  <div class="flex items-center gap-3">
                    <img src="${MK.esc(p.image)}" alt="" class="w-12 h-12 rounded-sm object-cover border border-white/10">
                    <div>
                      <a href="/watches/${MK.esc(p.slug)}" target="_blank" class="text-ivory font-medium hover:text-gold-light">${MK.esc(p.name)}</a>
                      <p class="text-[11px] font-mono-num text-muted">${MK.esc(p.sku)}${p.featured ? ' · ★ Featured' : ''}</p>
                    </div>
                  </div>
                </td>
                <td class="p-4 text-pewter">${MK.esc(p.category)}</td>
                <td class="p-4 text-right font-mono-num text-gold-light">${MK.money(p.price)}</td>
                <td class="p-4 text-right font-mono-num ${p.stock <= 7 ? 'text-amber-300' : 'text-ivory'}">${p.stock}</td>
                <td class="p-4 text-right space-x-2">
                  <button type="button" onclick="window.MKAdmin.editProduct(${p.id})" class="px-3 py-1 text-xs border border-gold/40 text-gold-light rounded-sm hover:bg-gold/10">Edit</button>
                  <button type="button" onclick="window.MKAdmin.deleteProduct(${p.id}, '${MK.esc(p.name).replace(/'/g, "\\'")}')" class="px-3 py-1 text-xs border border-red-400/30 text-red-300 rounded-sm hover:bg-red-500/10">Delete</button>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  async function loadOrders() {
    const panel = document.getElementById('admin-panel-orders');
    const { orders } = await MK.api('/api/admin/orders');
    cachedOrders = orders;
    const statuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    panel.innerHTML = `
      <h2 class="font-display text-3xl text-ivory">Orders Management (${orders.length})</h2>
      <div class="luxury-card overflow-x-auto">
        <table class="w-full text-sm min-w-[820px]">
          <thead class="text-[10px] uppercase tracking-[0.18em] text-muted border-b border-white/10 bg-white/[0.02]">
            <tr><th class="text-left p-4">Order</th><th class="text-left p-4">Customer</th><th class="text-left p-4">Items</th><th class="text-right p-4">Total</th><th class="text-left p-4">Status</th></tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            ${orders
              .map(
                (o) => `
              <tr>
                <td class="p-4"><span class="font-mono-num text-xs text-gold-light block">${MK.esc(o.order_number)}</span><span class="text-[11px] text-muted">${MK.esc(String(o.created_at).slice(0, 10))}</span></td>
                <td class="p-4 text-ivory">${MK.esc(o.customer_name)}<span class="block text-xs text-muted">${MK.esc(o.customer_email)}</span><span class="block text-[11px] text-muted max-w-[200px] truncate">${MK.esc(o.shipping_address)}</span></td>
                <td class="p-4 text-xs text-pewter">${o.items.map((it) => `${MK.esc(it.product_name)} ×${it.quantity}`).join('<br>')}</td>
                <td class="p-4 text-right font-mono-num text-gold-light">${MK.money(o.total)}</td>
                <td class="p-4">
                  <select onchange="window.MKAdmin.updateOrderStatus(${o.id}, this.value)" class="mk-select !py-1.5 !text-xs w-36">
                    ${statuses.map((s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  async function loadUsers() {
    const panel = document.getElementById('admin-panel-users');
    const { users } = await MK.api('/api/admin/users');
    panel.innerHTML = `
      <h2 class="font-display text-3xl text-ivory">Registered Users (${users.length})</h2>
      <div class="luxury-card overflow-x-auto">
        <table class="w-full text-sm min-w-[740px]">
          <thead class="text-[10px] uppercase tracking-[0.18em] text-muted border-b border-white/10 bg-white/[0.02]">
            <tr><th class="text-left p-4">Name / Email</th><th class="text-left p-4">Contact</th><th class="text-left p-4">Role</th><th class="text-right p-4">Orders</th><th class="text-right p-4">Spent</th><th class="text-right p-4">Action</th></tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            ${users
              .map(
                (u) => `
              <tr>
                <td class="p-4"><span class="text-ivory font-medium block">${MK.esc(u.name)}</span><span class="text-xs text-muted">${MK.esc(u.email)}</span></td>
                <td class="p-4 text-xs text-pewter">${MK.esc(u.contact || '—')}</td>
                <td class="p-4"><span class="status-pill ${u.role === 'admin' ? 'status-shipped' : 'status-confirmed'}">${MK.esc(u.role)}</span></td>
                <td class="p-4 text-right font-mono-num text-ivory">${u.order_count}</td>
                <td class="p-4 text-right font-mono-num text-gold-light">${MK.money(u.total_spent)}</td>
                <td class="p-4 text-right">
                  ${u.role !== 'admin' ? `<button type="button" onclick="window.MKAdmin.deleteUser(${u.id}, '${MK.esc(u.email)}')" class="px-3 py-1 text-xs border border-red-400/30 text-red-300 rounded-sm hover:bg-red-500/10">Delete</button>` : '<span class="text-[11px] text-muted">Protected</span>'}
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;
  }

  async function loadBlogs() {
    const panel = document.getElementById('admin-panel-blogs');
    const { blogs } = await MK.api('/api/admin/blogs');
    panel.innerHTML = `
      <div class="flex justify-between items-center">
        <h2 class="font-display text-3xl text-ivory">SEO Blog Articles (${blogs.length})</h2>
        <button type="button" onclick="window.MKAdmin.openBlogModal()" class="btn-gold !py-2">+ Publish Article</button>
      </div>
      <div class="grid md:grid-cols-2 gap-4">
        ${blogs
          .map(
            (b) => `
          <div class="luxury-card p-5 flex gap-4">
            <img src="${MK.esc(b.image)}" alt="" class="w-20 h-20 rounded-sm object-cover shrink-0">
            <div class="flex-1 min-w-0">
              <p class="text-[10px] uppercase tracking-[0.18em] text-gold-light">${MK.esc(b.category)} · ${MK.esc(b.read_time)}</p>
              <a href="/blog/${MK.esc(b.slug)}" target="_blank" class="font-display text-xl text-ivory hover:text-gold-light line-clamp-1">${MK.esc(b.title)}</a>
              <p class="text-xs text-pewter line-clamp-2 mt-1">${MK.esc(b.excerpt)}</p>
              <button type="button" onclick="window.MKAdmin.deleteBlog(${b.id})" class="text-[11px] text-red-300 hover:underline mt-2">Delete</button>
            </div>
          </div>`
          )
          .join('')}
      </div>`;
  }

  async function loadInbox() {
    const panel = document.getElementById('admin-panel-inbox');
    const [{ messages }, { subscribers }, { consents }] = await Promise.all([
      MK.api('/api/admin/messages'),
      MK.api('/api/admin/subscribers'),
      MK.api('/api/admin/consents'),
    ]);

    panel.innerHTML = `
      <div class="grid lg:grid-cols-2 gap-6">
        <div class="luxury-card p-6">
          <h2 class="font-display text-2xl text-ivory mb-4">Concierge Inquiries (${messages.length})</h2>
          <div class="space-y-3 max-h-96 overflow-y-auto">
            ${
              messages.length
                ? messages
                    .map(
                      (m) => `
                <div class="p-3.5 bg-white/[0.02] border border-white/5 rounded-sm text-xs space-y-1">
                  <div class="flex justify-between"><strong class="text-ivory">${MK.esc(m.subject)}</strong><span class="text-gold-light">${MK.esc(m.status)}</span></div>
                  <p class="text-pewter">${MK.esc(m.name)} (${MK.esc(m.email)})</p>
                  <p class="text-[#d6d2c9] pt-1">${MK.esc(m.message)}</p>
                </div>`
                    )
                    .join('')
                : '<p class="text-xs text-pewter">No messages yet.</p>'
            }
          </div>
        </div>
        <div class="luxury-card p-6 space-y-6">
          <div>
            <h2 class="font-display text-2xl text-ivory mb-3">Newsletter Subscribers (${subscribers.length})</h2>
            <div class="space-y-1.5 max-h-40 overflow-y-auto text-xs">
              ${subscribers.length ? subscribers.map((s) => `<div class="flex justify-between py-1 border-b border-white/5"><span class="text-ivory">${MK.esc(s.email)}</span><span class="text-muted">${MK.esc(String(s.created_at).slice(0, 10))}</span></div>`).join('') : '<p class="text-pewter">No subscribers yet.</p>'}
            </div>
          </div>
          <div>
            <h2 class="font-display text-2xl text-ivory mb-3">GDPR Cookie Consent Log (${consents.length})</h2>
            <div class="space-y-1.5 max-h-44 overflow-y-auto text-[11px]">
              ${consents.length ? consents.map((c) => `<div class="flex justify-between py-1 border-b border-white/5"><span class="font-mono-num text-pewter">${MK.esc(c.consent_id.slice(0, 16))}</span><span class="text-gold-light">P:${c.preferences} A:${c.analytics} M:${c.marketing}</span></div>`).join('') : '<p class="text-pewter">No consent events logged yet.</p>'}
            </div>
          </div>
        </div>
      </div>`;
  }

  // Product modal handling
  const pModal = document.getElementById('admin-product-modal');
  const pForm = document.getElementById('admin-product-form');
  const bModal = document.getElementById('admin-blog-modal');
  const bForm = document.getElementById('admin-blog-form');

  pForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(pForm);
    const body = Object.fromEntries(fd.entries());
    body.featured = Boolean(pForm.featured.checked);
    const id = body.id;
    delete body.id;
    try {
      const res = id
        ? await MK.api(`/api/admin/products/${id}`, { method: 'PUT', body })
        : await MK.api('/api/admin/products', { method: 'POST', body });
      MK.toast(res.message, 'success');
      pModal.classList.remove('open');
      loadProducts();
    } catch (err) {
      MK.toast(err.message, 'error');
    }
  });

  bForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(bForm);
    try {
      const res = await MK.api('/api/admin/blogs', { method: 'POST', body: Object.fromEntries(fd.entries()) });
      MK.toast(res.message, 'success');
      bModal.classList.remove('open');
      bForm.reset();
      loadBlogs();
    } catch (err) {
      MK.toast(err.message, 'error');
    }
  });

  window.MKAdmin = {
    goTab: switchTab,
    openProductModal() {
      pForm.reset();
      pForm.id.value = '';
      pForm.image.value = '/images/watch-aurelia-chrono.jpg';
      document.getElementById('admin-product-modal-title').textContent = 'Add New Timepiece';
      pModal.classList.add('open');
    },
    closeProductModal() {
      pModal.classList.remove('open');
    },
    editProduct(id) {
      const p = cachedProducts.find((x) => Number(x.id) === Number(id));
      if (!p) return;
      pForm.id.value = p.id;
      ['name', 'sku', 'category', 'movement', 'collection', 'price', 'compare_price', 'stock', 'subtitle', 'badge', 'image', 'case_diameter', 'water_resistance', 'power_reserve', 'description'].forEach((k) => {
        if (pForm[k]) pForm[k].value = p[k] ?? '';
      });
      pForm.featured.checked = Boolean(p.featured);
      document.getElementById('admin-product-modal-title').textContent = `Edit ${p.name}`;
      pModal.classList.add('open');
    },
    async deleteProduct(id, name) {
      if (!confirm(`Delete "${name}" permanently?`)) return;
      try {
        const res = await MK.api(`/api/admin/products/${id}`, { method: 'DELETE' });
        MK.toast(res.message, 'success');
        loadProducts();
      } catch (err) {
        MK.toast(err.message, 'error');
      }
    },
    async updateOrderStatus(id, status) {
      try {
        const res = await MK.api(`/api/admin/orders/${id}/status`, { method: 'PUT', body: { status } });
        MK.toast(res.message, 'success');
      } catch (err) {
        MK.toast(err.message, 'error');
      }
    },
    async deleteUser(id, email) {
      if (!confirm(`Delete user "${email}"?`)) return;
      try {
        const res = await MK.api(`/api/admin/users/${id}`, { method: 'DELETE' });
        MK.toast(res.message, 'success');
        loadUsers();
      } catch (err) {
        MK.toast(err.message, 'error');
      }
    },
    openBlogModal() { bModal.classList.add('open'); },
    closeBlogModal() { bModal.classList.remove('open'); },
    async deleteBlog(id) {
      if (!confirm('Delete this blog article?')) return;
      await MK.api(`/api/admin/blogs/${id}`, { method: 'DELETE' });
      MK.toast('Article removed.', 'success');
      loadBlogs();
    },
    async logout() {
      await MK.api('/api/auth/logout', { method: 'POST' });
      window.location.href = '/';
    },
  };

  loadOverview();
})();
