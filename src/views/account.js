const { esc } = require('../utils/helpers');
const { renderLayout } = require('./layout');
const { renderBreadcrumb } = require('./components');

function renderCartPage(req) {
  const content = `
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
    ${renderBreadcrumb([{ name: 'Home', url: '/' }, { name: 'Shopping Bag', url: '/cart' }])}
    <h1 class="font-display text-4xl sm:text-5xl text-ivory mb-8">Your Vault Bag</h1>
    <div id="cart-page-root" class="min-h-[300px]">
      <div class="py-16 text-center text-pewter text-sm">Loading your bag...</div>
    </div>
  </section>`;

  return renderLayout({
    req,
    pageScript: '/js/cart.js',
    seo: {
      title: 'Shopping Bag | MK Horology',
      description: 'Review your selected MK luxury watches, apply privilege coupons, and proceed to insured checkout.',
      canonicalPath: '/cart',
      noindex: true,
    },
    content,
  });
}

function renderWishlistPage(req) {
  const content = `
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
    ${renderBreadcrumb([{ name: 'Home', url: '/' }, { name: 'Wishlist', url: '/wishlist' }])}
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
      <div>
        <p class="text-[11px] uppercase tracking-[0.24em] text-gold-light">Curated Saves</p>
        <h1 class="font-display text-4xl sm:text-5xl text-ivory mt-1">Your Private Wishlist</h1>
      </div>
      <a href="/watches" class="btn-outline-gold !py-2.5">Continue Exploring</a>
    </div>
    <div id="wishlist-page-root" class="min-h-[260px]">
      <div class="py-16 text-center text-pewter text-sm">Loading saved timepieces...</div>
    </div>
  </section>`;

  return renderLayout({
    req,
    pageScript: '/js/wishlist.js',
    seo: {
      title: 'My Wishlist | MK Horology',
      description: 'View and manage your saved MK luxury timepieces.',
      canonicalPath: '/wishlist',
      noindex: true,
    },
    content,
  });
}

function renderCheckoutPage(req) {
  const user = req.user;
  const content = `
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
    ${renderBreadcrumb([
      { name: 'Home', url: '/' },
      { name: 'Shopping Bag', url: '/cart' },
      { name: 'Checkout', url: '/checkout' },
    ])}
    <h1 class="font-display text-4xl sm:text-5xl text-ivory mb-2">Insured Checkout</h1>
    <p class="text-sm text-pewter mb-10">Complimentary armored insurance across India on orders above ₹25,000. Demo payment simulation — no real card or UPI account is charged.</p>

    <div id="checkout-root" class="grid lg:grid-cols-12 gap-10">
      <form id="checkout-form" class="lg:col-span-7 space-y-6">
        <div class="luxury-card p-6 sm:p-8 space-y-5">
          <h2 class="font-display text-2xl text-ivory border-b border-white/10 pb-3">1. Delivery Details</h2>
          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Recipient Name</label>
              <input name="customerName" required value="${user ? esc(user.name) : ''}" placeholder="Full name" class="mk-input text-sm">
            </div>
            <div>
              <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Email Address</label>
              <input name="customerEmail" type="email" required value="${user ? esc(user.email) : ''}" placeholder="you@example.com" class="mk-input text-sm">
            </div>
          </div>
          <div>
            <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Contact Phone</label>
            <input name="customerContact" required value="${user ? esc(user.contact) : ''}" placeholder="+91 98201 44520" class="mk-input text-sm">
          </div>
          <div>
            <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Complete Shipping Address</label>
            <textarea name="shippingAddress" required rows="3" placeholder="Street, apartment, city, postal code, country" class="mk-textarea text-sm">${user ? esc(user.address) : ''}</textarea>
          </div>
          <div>
            <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Concierge / Gift Notes (Optional)</label>
            <input name="notes" placeholder="Gift wrap, engraving note, delivery instructions..." class="mk-input text-sm">
          </div>
        </div>

        <div class="luxury-card p-6 sm:p-8 space-y-4">
          <h2 class="font-display text-2xl text-ivory border-b border-white/10 pb-3">2. Shipping Method</h2>
          <label class="flex items-center justify-between gap-4 p-4 border border-white/10 rounded-sm cursor-pointer hover:border-gold/40">
            <span class="flex items-center gap-3">
              <input type="radio" name="shippingMethod" value="standard" checked class="accent-[#d4af6a]">
              <span><strong class="text-sm text-ivory block">Standard Insured Courier</strong><span class="text-xs text-pewter">3–5 business days across India · Free over ₹25,000</span></span>
            </span>
            <span id="ship-standard-label" class="font-mono-num text-sm text-gold-light">₹0</span>
          </label>
          <label class="flex items-center justify-between gap-4 p-4 border border-white/10 rounded-sm cursor-pointer hover:border-gold/40">
            <span class="flex items-center gap-3">
              <input type="radio" name="shippingMethod" value="express" class="accent-[#d4af6a]">
              <span><strong class="text-sm text-ivory block">Express Armored Air Courier</strong><span class="text-xs text-pewter">24–48 hours (Metro Cities) · Priority OTP delivery</span></span>
            </span>
            <span class="font-mono-num text-sm text-gold-light">₹1,499</span>
          </label>
        </div>

        <div class="luxury-card p-6 sm:p-8 space-y-4">
          <h2 class="font-display text-2xl text-ivory border-b border-white/10 pb-3">3. Payment Method (Demo Simulation)</h2>
          <div class="grid sm:grid-cols-3 gap-3">
            <label class="p-3.5 border border-gold/40 bg-gold/5 rounded-sm cursor-pointer flex items-center gap-2 text-sm text-ivory">
              <input type="radio" name="paymentMethod" value="card" checked class="accent-[#d4af6a]"> Card
            </label>
            <label class="p-3.5 border border-white/10 rounded-sm cursor-pointer flex items-center gap-2 text-sm text-ivory">
              <input type="radio" name="paymentMethod" value="upi" class="accent-[#d4af6a]"> UPI / QR
            </label>
            <label class="p-3.5 border border-white/10 rounded-sm cursor-pointer flex items-center gap-2 text-sm text-ivory">
              <input type="radio" name="paymentMethod" value="cod" class="accent-[#d4af6a]"> Cash on Delivery
            </label>
          </div>
          <div id="pay-card-fields" class="grid sm:grid-cols-2 gap-3 pt-2">
            <input placeholder="Card Number (demo: 4242 4242 4242 4242)" class="mk-input text-sm sm:col-span-2">
            <input placeholder="MM / YY" class="mk-input text-sm">
            <input placeholder="CVV" class="mk-input text-sm">
          </div>
          <div id="pay-upi-fields" class="hidden pt-2">
            <input placeholder="yourname@upi (demo)" class="mk-input text-sm">
          </div>
          <p class="text-[11px] text-muted">No actual charge is processed. Orders persist directly into SQLite.</p>
        </div>

        <button type="submit" id="place-order-btn" class="btn-gold w-full !py-4 text-sm">Place Insured Order</button>
      </form>

      <aside class="lg:col-span-5">
        <div class="luxury-card p-6 sm:p-8 sticky top-28 space-y-5">
          <h2 class="font-display text-2xl text-ivory border-b border-white/10 pb-3">Order Summary</h2>
          <div id="checkout-items" class="space-y-3 max-h-80 overflow-y-auto"></div>
          <div class="flex flex-col sm:flex-row gap-2 pt-3 border-t border-white/10">
            <input id="checkout-coupon-input" placeholder="Coupon (MK10, LUXURY15, WELCOME5000)" class="mk-input text-xs">
            <button type="button" id="apply-coupon-btn" class="btn-outline-gold !py-2.5 sm:!py-2 !px-4 shrink-0">Apply</button>
          </div>
          <div id="checkout-totals" class="space-y-2 text-sm pt-3 border-t border-white/10"></div>
        </div>
      </aside>
    </div>

    <div id="order-confirmation" class="hidden max-w-2xl mx-auto"></div>
  </section>`;

  return renderLayout({
    req,
    pageScript: '/js/checkout.js',
    seo: {
      title: 'Insured Checkout | MK Horology',
      description: 'Complete your MK Horology order with insured global delivery.',
      canonicalPath: '/checkout',
      noindex: true,
    },
    content,
  });
}

function renderAccountPage(req) {
  const user = req.user;
  const content = `
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
    ${renderBreadcrumb([{ name: 'Home', url: '/' }, { name: 'My Account', url: '/account' }])}
    ${
      !user
        ? `
      <div class="max-w-xl mx-auto luxury-card p-7 sm:p-10">
        <div class="text-center mb-8">
          <p class="text-[11px] uppercase tracking-[0.26em] text-gold-light">MK Collector Vault</p>
          <h1 class="font-display text-4xl text-ivory mt-2">Sign In or Create Account</h1>
          <p class="text-xs text-pewter mt-2">Manage orders, saved wishlists, profile address, and GDPR preferences.</p>
        </div>

        <div class="grid grid-cols-2 border border-white/10 rounded-sm p-1 mb-6 bg-obsidian">
          <button type="button" id="tab-login" class="py-2.5 text-xs uppercase tracking-[0.16em] bg-gold text-[#0b0a08] font-semibold rounded-sm">Sign In</button>
          <button type="button" id="tab-register" class="py-2.5 text-xs uppercase tracking-[0.16em] text-pewter hover:text-ivory rounded-sm">Register</button>
        </div>

        <form id="login-form" class="space-y-4">
          <div>
            <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Email Address</label>
            <input name="email" type="email" required placeholder="you@example.com" class="mk-input text-sm">
          </div>
          <div>
            <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Password</label>
            <input name="password" type="password" required placeholder="••••••••" class="mk-input text-sm">
          </div>
          <button type="submit" class="btn-gold w-full !py-3.5">Sign In</button>
          <div class="p-3.5 bg-gold/5 border border-gold/20 rounded-sm text-xs text-pewter space-y-1">
            <p><strong class="text-gold-light">Admin Access:</strong> <code>admin@gmail.com</code> / <code>admin@123</code></p>
            <p><strong class="text-gold-light">Demo Collector:</strong> <code>collector@mkhorology.in</code> / <code>demo@123</code></p>
          </div>
        </form>

        <form id="register-form" class="hidden space-y-4">
          <div>
            <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Full Name</label>
            <input name="name" required minlength="2" placeholder="Your full name" class="mk-input text-sm">
          </div>
          <div class="grid sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Email</label>
              <input name="email" type="email" required placeholder="you@example.com" class="mk-input text-sm">
            </div>
            <div>
              <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Contact Phone</label>
              <input name="contact" required minlength="7" placeholder="+91 98201 44520" class="mk-input text-sm">
            </div>
          </div>
          <div>
            <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Shipping Address</label>
            <textarea name="address" required minlength="6" rows="2" placeholder="Street, city, postal code, country" class="mk-textarea text-sm"></textarea>
          </div>
          <div>
            <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1.5">Password</label>
            <input name="password" type="password" required minlength="6" placeholder="Minimum 6 characters" class="mk-input text-sm">
          </div>
          <button type="submit" class="btn-gold w-full !py-3.5">Create Collector Account</button>
        </form>
      </div>`
        : `
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/10 mb-10">
        <div>
          <p class="text-[11px] uppercase tracking-[0.24em] text-gold-light">${user.role === 'admin' ? 'Administrator Account' : 'Collector Member'}</p>
          <h1 class="font-display text-4xl sm:text-5xl text-ivory mt-1">Welcome, ${esc(user.name)}</h1>
          <p class="text-sm text-pewter mt-1">${esc(user.email)}</p>
        </div>
        <div class="flex flex-wrap gap-2.5">
          ${user.role === 'admin' ? `<a href="/admin" class="btn-gold !py-2.5">Open Admin Dashboard</a>` : ''}
          <a href="/api/auth/export-data" class="btn-outline-gold !py-2.5">Export My Data</a>
          <button type="button" id="logout-btn" class="btn-ghost !py-2.5">Sign Out</button>
        </div>
      </div>

      <div class="grid lg:grid-cols-12 gap-8">
        <!-- Profile & Password -->
        <div class="lg:col-span-5 space-y-6">
          <div class="luxury-card p-6 sm:p-7">
            <h2 class="font-display text-2xl text-ivory mb-4">Profile Details</h2>
            <form id="profile-form" class="space-y-4">
              <div>
                <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1">Full Name</label>
                <input name="name" required value="${esc(user.name)}" class="mk-input text-sm">
              </div>
              <div>
                <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1">Email (Read-only)</label>
                <input disabled value="${esc(user.email)}" class="mk-input text-sm opacity-60 cursor-not-allowed">
              </div>
              <div>
                <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1">Contact Phone</label>
                <input name="contact" required value="${esc(user.contact)}" class="mk-input text-sm">
              </div>
              <div>
                <label class="block text-[11px] uppercase tracking-[0.16em] text-pewter mb-1">Default Shipping Address</label>
                <textarea name="address" required rows="3" class="mk-textarea text-sm">${esc(user.address)}</textarea>
              </div>
              <button type="submit" class="btn-gold w-full">Save Profile</button>
            </form>
          </div>

          <div class="luxury-card p-6 sm:p-7">
            <h2 class="font-display text-2xl text-ivory mb-4">Change Password</h2>
            <form id="password-form" class="space-y-3.5">
              <input name="currentPassword" type="password" required placeholder="Current password" class="mk-input text-sm">
              <input name="newPassword" type="password" required minlength="6" placeholder="New password (min 6 chars)" class="mk-input text-sm">
              <button type="submit" class="btn-outline-gold w-full">Update Password</button>
            </form>
          </div>
        </div>

        <!-- Order History -->
        <div class="lg:col-span-7">
          <div class="luxury-card p-6 sm:p-7">
            <div class="flex items-center justify-between mb-6">
              <h2 class="font-display text-2xl text-ivory">Order History</h2>
              <a href="/watches" class="text-xs text-gold-light uppercase tracking-[0.14em] hover:underline">Shop More →</a>
            </div>
            <div id="account-orders-list" class="space-y-4">
              <p class="text-sm text-pewter py-8 text-center">Loading your orders...</p>
            </div>
          </div>
        </div>
      </div>`
    }
  </section>`;

  return renderLayout({
    req,
    pageScript: '/js/account.js',
    seo: {
      title: 'My Account | MK Horology',
      description: 'Sign in, manage your MK Horology profile, track orders, and control GDPR privacy preferences.',
      canonicalPath: '/account',
      noindex: true,
    },
    content,
  });
}

module.exports = { renderCartPage, renderWishlistPage, renderCheckoutPage, renderAccountPage };
