const { esc } = require('../utils/helpers');
const { renderLayout } = require('./layout');

function renderAdminPage(req) {
  const user = req.user;
  const isAdmin = user && user.role === 'admin';

  const content = !isAdmin
    ? `
    <section class="max-w-lg mx-auto px-4 py-24 text-center">
      <div class="luxury-card p-10 space-y-5">
        <p class="text-[11px] uppercase tracking-[0.26em] text-gold-light">Restricted Atelier</p>
        <h1 class="font-display text-4xl text-ivory">Administrator Sign In</h1>
        <p class="text-sm text-pewter">Please sign in with administrator credentials to manage products, orders, users, and SEO journal articles.</p>
        <form id="admin-quick-login" class="space-y-4 text-left pt-2">
          <input name="email" type="email" required value="admin@gmail.com" placeholder="admin@gmail.com" class="mk-input text-sm">
          <input name="password" type="password" required placeholder="Password" class="mk-input text-sm">
          <button type="submit" class="btn-gold w-full !py-3.5">Enter Command Center</button>
        </form>
        <p class="text-xs text-muted">Default credentials: <code>admin@gmail.com</code> / <code>admin@123</code></p>
      </div>
    </section>
    <script>
      document.getElementById('admin-quick-login')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = e.target.email.value.trim();
        const password = e.target.password.value;
        try {
          const res = await MK.api('/api/auth/login', { method: 'POST', body: { email, password } });
          if (res.user.role !== 'admin') throw new Error('This account does not have administrator access.');
          window.location.reload();
        } catch (err) {
          MK.toast(err.message, 'error');
        }
      });
    </script>`
    : `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      <!-- Top Bar -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-gold/20 mb-8">
        <div>
          <p class="text-[11px] uppercase tracking-[0.26em] text-gold-light">MK Horology · Executive Suite</p>
          <h1 class="font-display text-4xl sm:text-5xl text-ivory mt-1">Admin Command Center</h1>
          <p class="text-xs text-pewter mt-1">Signed in as ${esc(user.email)}</p>
        </div>
        <div class="flex flex-wrap gap-2.5">
          <button type="button" onclick="window.MKAdmin.openProductModal()" class="btn-gold !py-2.5">+ Add Watch</button>
          <a href="/sitemap.xml" target="_blank" class="btn-outline-gold !py-2.5">View Sitemap</a>
          <button type="button" onclick="window.MKAdmin.logout()" class="btn-ghost !py-2.5">Sign Out</button>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 mb-8 border-b border-white/10 pb-3" role="tablist">
        ${[
          ['overview', 'Overview'],
          ['products', 'Products'],
          ['orders', 'Orders'],
          ['users', 'Users'],
          ['blogs', 'SEO Blogs'],
          ['inbox', 'Inbox & GDPR'],
        ]
          .map(
            ([id, label], i) => `
          <button type="button" data-admin-tab="${id}" class="shrink-0 px-4 py-2 text-xs uppercase tracking-[0.14em] sm:tracking-[0.16em] rounded-sm border transition-colors ${i === 0 ? 'bg-gold text-[#0b0a08] border-gold font-semibold' : 'border-white/10 text-pewter hover:text-ivory hover:border-gold/40'}">${label}</button>`
          )
          .join('')}
      </div>

      <!-- Tab Panels -->
      <div id="admin-panel-overview" class="space-y-8"></div>
      <div id="admin-panel-products" class="hidden space-y-5"></div>
      <div id="admin-panel-orders" class="hidden space-y-5"></div>
      <div id="admin-panel-users" class="hidden space-y-5"></div>
      <div id="admin-panel-blogs" class="hidden space-y-5"></div>
      <div id="admin-panel-inbox" class="hidden space-y-6"></div>
    </section>

    <!-- Add/Edit Product Modal -->
    <div id="admin-product-modal" class="backdrop-fade fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div class="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#101015] border border-gold/30 rounded-sm p-6 sm:p-8 shadow-2xl">
        <div class="flex items-center justify-between mb-6 pb-3 border-b border-white/10">
          <h2 id="admin-product-modal-title" class="font-display text-3xl text-ivory">Add Timepiece</h2>
          <button type="button" onclick="window.MKAdmin.closeProductModal()" class="text-pewter hover:text-white text-xl">✕</button>
        </div>
        <form id="admin-product-form" class="space-y-4">
          <input type="hidden" name="id">
          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-[10px] uppercase tracking-[0.18em] text-pewter mb-1">Watch Name *</label>
              <input name="name" required class="mk-input text-sm" placeholder="MK Royal Heritage">
            </div>
            <div>
              <label class="block text-[10px] uppercase tracking-[0.18em] text-pewter mb-1">SKU *</label>
              <input name="sku" required class="mk-input text-sm" placeholder="MK-RH-4012">
            </div>
          </div>
          <div class="grid sm:grid-cols-3 gap-4">
            <div>
              <label class="block text-[10px] uppercase tracking-[0.18em] text-pewter mb-1">Category *</label>
              <select name="category" class="mk-select text-sm">
                <option>Chronograph</option>
                <option>Diver</option>
                <option>Automatic</option>
                <option>GMT</option>
                <option>Dress</option>
                <option>Women</option>
                <option>Smart Luxury</option>
              </select>
            </div>
            <div>
              <label class="block text-[10px] uppercase tracking-[0.18em] text-pewter mb-1">Movement</label>
              <input name="movement" class="mk-input text-sm" value="Automatic">
            </div>
            <div>
              <label class="block text-[10px] uppercase tracking-[0.18em] text-pewter mb-1">Collection</label>
              <input name="collection" class="mk-input text-sm" value="Mumbai Atelier">
            </div>
          </div>
          <div class="grid sm:grid-cols-3 gap-4">
            <div>
              <label class="block text-[10px] uppercase tracking-[0.18em] text-pewter mb-1">Price (INR ₹) *</label>
              <input name="price" type="number" step="1" required class="mk-input text-sm" placeholder="179990">
            </div>
            <div>
              <label class="block text-[10px] uppercase tracking-[0.18em] text-pewter mb-1">MRP / Compare (₹)</label>
              <input name="compare_price" type="number" step="1" class="mk-input text-sm" placeholder="209990">
            </div>
            <div>
              <label class="block text-[10px] uppercase tracking-[0.18em] text-pewter mb-1">Stock Qty *</label>
              <input name="stock" type="number" required value="10" class="mk-input text-sm">
            </div>
          </div>
          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-[10px] uppercase tracking-[0.18em] text-pewter mb-1">Subtitle</label>
              <input name="subtitle" class="mk-input text-sm" placeholder="Ceramic Bezel · Sapphire Crystal">
            </div>
            <div>
              <label class="block text-[10px] uppercase tracking-[0.18em] text-pewter mb-1">Badge (optional)</label>
              <input name="badge" class="mk-input text-sm" placeholder="Limited / Bestseller">
            </div>
          </div>
          <div>
            <label class="block text-[10px] uppercase tracking-[0.18em] text-pewter mb-1">Image Path or URL</label>
            <select id="admin-image-preset" onchange="if(this.value) this.form.image.value=this.value" class="mk-select text-xs mb-2">
              <option value="">Choose built-in studio photography...</option>
              <option value="/images/watch-aurelia-chrono.jpg">Rose Gold Chronograph</option>
              <option value="/images/watch-sovereign-diver.jpg">Emerald Titanium Diver</option>
              <option value="/images/watch-nocturne-skeleton.jpg">Nocturne Skeleton Noir</option>
              <option value="/images/watch-meridian-gmt.jpg">Meridian GMT Navy/Bronze</option>
              <option value="/images/watch-celeste-women.jpg">Céleste Rose Gold Women</option>
              <option value="/images/hero-watch.jpg">Imperial Fluted Noir</option>
            </select>
            <input name="image" required class="mk-input text-sm" value="/images/watch-aurelia-chrono.jpg">
          </div>
          <div class="grid sm:grid-cols-3 gap-4">
            <input name="case_diameter" class="mk-input text-xs" placeholder="Diameter (41 mm)" value="41 mm">
            <input name="water_resistance" class="mk-input text-xs" placeholder="Water Resist (100 m)" value="100 m / 10 ATM">
            <input name="power_reserve" class="mk-input text-xs" placeholder="Reserve (68 Hours)" value="68 Hours">
          </div>
          <div>
            <label class="block text-[10px] uppercase tracking-[0.18em] text-pewter mb-1">Description *</label>
            <textarea name="description" required rows="3" class="mk-textarea text-sm"></textarea>
          </div>
          <label class="inline-flex items-center gap-2 text-xs text-pewter">
            <input type="checkbox" name="featured" class="accent-[#d4af6a]"> Feature on Homepage Vault
          </label>
          <div class="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button type="button" onclick="window.MKAdmin.closeProductModal()" class="btn-ghost">Cancel</button>
            <button type="submit" class="btn-gold">Save Timepiece</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Add Blog Modal -->
    <div id="admin-blog-modal" class="backdrop-fade fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div class="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#101015] border border-gold/30 rounded-sm p-6 sm:p-8 shadow-2xl">
        <div class="flex items-center justify-between mb-6 pb-3 border-b border-white/10">
          <h2 class="font-display text-3xl text-ivory">Publish SEO Blog Post</h2>
          <button type="button" onclick="window.MKAdmin.closeBlogModal()" class="text-pewter hover:text-white text-xl">✕</button>
        </div>
        <form id="admin-blog-form" class="space-y-4">
          <input name="title" required placeholder="Article Title *" class="mk-input text-sm">
          <div class="grid sm:grid-cols-2 gap-3">
            <input name="category" required value="Buyer Guides" placeholder="Category" class="mk-input text-sm">
            <input name="read_time" value="5 min read" placeholder="Read time" class="mk-input text-sm">
          </div>
          <input name="image" value="/images/hero-watch.jpg" placeholder="Image path" class="mk-input text-sm">
          <textarea name="excerpt" required rows="2" placeholder="SEO meta excerpt *" class="mk-textarea text-sm"></textarea>
          <textarea name="content_html" required rows="6" placeholder="Article HTML body (<p>, <h2>, <ul>...)" class="mk-textarea text-xs font-mono-num"></textarea>
          <input name="tags" placeholder="Tags (comma-separated)" class="mk-input text-xs">
          <div class="flex justify-end gap-3 pt-3 border-t border-white/10">
            <button type="button" onclick="window.MKAdmin.closeBlogModal()" class="btn-ghost">Cancel</button>
            <button type="submit" class="btn-gold">Publish Article</button>
          </div>
        </form>
      </div>
    </div>`;

  return renderLayout({
    req,
    pageScript: isAdmin ? '/js/admin.js' : '',
    seo: {
      title: 'Admin Dashboard | MK Horology',
      description: 'Executive dashboard for MK Horology.',
      canonicalPath: '/admin',
      noindex: true,
    },
    content,
  });
}

module.exports = { renderAdminPage };
