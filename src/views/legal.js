const { BRAND, getSiteUrl } = require('../config');
const { esc } = require('../utils/helpers');
const { buildBreadcrumbSchema } = require('../utils/seo');
const { renderLayout } = require('./layout');
const { renderBreadcrumb } = require('./components');

function renderLegalShell(req, { title, subtitle, canonicalPath, metaDesc, bodyHtml, extraScripts = '' }) {
  const siteUrl = getSiteUrl(req);
  const content = `
  <section class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
    ${renderBreadcrumb([{ name: 'Home', url: '/' }, { name: title, url: canonicalPath }])}
    <header class="pb-8 border-b border-gold/20 mb-10">
      <p class="text-[11px] uppercase tracking-[0.26em] text-gold-light">Legal &amp; Governance · Policy v${BRAND.policyVersion}</p>
      <h1 class="font-display text-4xl sm:text-5xl text-ivory mt-2">${esc(title)}</h1>
      <p class="text-sm text-pewter mt-3">${esc(subtitle)} · Last updated December 2026</p>
    </header>
    <div class="editorial-prose">
      ${bodyHtml}
    </div>
    ${extraScripts}
  </section>`;

  return renderLayout({
    req,
    seo: {
      title: `${title} | MK Horology`,
      description: metaDesc,
      canonicalPath,
      schemas: [
        buildBreadcrumbSchema(siteUrl, [
          { name: 'Home', url: '/' },
          { name: title, url: canonicalPath },
        ]),
      ],
    },
    content,
  });
}

function renderTermsPage(req) {
  return renderLegalShell(req, {
    title: 'Terms & Conditions',
    subtitle: 'Conditions governing the use of MK Horology website and purchase of luxury timepieces',
    canonicalPath: '/terms-and-conditions',
    metaDesc: 'Read MK Horology Terms & Conditions covering timepiece orders, pricing, international warranty, shipping, returns, and intellectual property.',
    bodyHtml: `
      <p class="lead">Welcome to <strong>MK Horology</strong>. By accessing or purchasing from our storefront, you agree to be bound by these Terms &amp; Conditions and all applicable e-commerce and consumer protection laws.</p>
      <h2>1. Orders, Pricing &amp; GST</h2>
      <p>All timepiece prices are displayed in Indian Rupees (INR / ₹). An order becomes binding once confirmed via your order receipt number. GST at 18% is calculated transparently at checkout and a formal GST tax invoice accompanies every dispatch. We reserve the right to cancel or correct pricing anomalies prior to dispatch.</p>
      <h2>2. Insured Pan-India Shipping &amp; Risk of Loss</h2>
      <p>Complimentary insured shipping across India applies to orders over ₹25,000 (₹499 standard below threshold). Armored express air delivery (₹1,499) is available at checkout. All parcels require adult recipient OTP/signature verification upon delivery.</p>
      <h2>3. 30-Day Returns &amp; Exchanges</h2>
      <p>Unworn timepieces with intact sapphire protective films, original tags, warranty card, and lacquer presentation vault may be returned within 30 calendar days of delivery for a full refund or exchange.</p>
      <h2>4. International Mechanical Warranty</h2>
      <p>Every MK timepiece is backed by a 5-year (or 7-year collector edition) international warranty covering manufacturing defects in movement components. Normal wear to leather straps, crystal impact damage, and unauthorized case openings are excluded.</p>
      <h2>5. Compliance &amp; Jurisdiction</h2>
      <p>This storefront aligns with the Consumer Protection (E-Commerce) Rules, 2020 (India). Any disputes shall be subject to the exclusive jurisdiction of the courts in Mumbai, Maharashtra.</p>
      <h2>6. Demo Checkout Notice</h2>
      <p>Payments on this practical web application simulate card, UPI, and Cash-on-Delivery confirmation without charging real financial instruments.</p>
      <h2>7. Intellectual Property</h2>
      <p>The MK Horology monogram crest, product photography, editorial essays, and design architecture remain the exclusive intellectual property of MK Horology India.</p>
      <h2>8. Contact</h2>
      <p>Questions regarding these terms may be sent to <a href="mailto:${esc(BRAND.email)}">${esc(BRAND.email)}</a>.</p>
    `,
  });
}

function renderPrivacyPage(req) {
  return renderLegalShell(req, {
    title: 'Privacy Policy',
    subtitle: 'How MK Horology collects, secures, and respects your personal data',
    canonicalPath: '/privacy-policy',
    metaDesc: 'Learn how MK Horology protects your personal data, passwords, orders, and cookie consent choices in compliance with GDPR and global privacy standards.',
    bodyHtml: `
      <p class="lead">MK Horology treats client discretion with the same rigor as mechanical precision. This Privacy Policy explains how personal information is processed across our store.</p>
      <h2>1. Information We Collect</h2>
      <ul>
        <li><strong>Account Data:</strong> Name, email address, contact number, shipping address, and securely salted password hashes (<code>bcryptjs</code> — plaintext passwords are never stored).</li>
        <li><strong>Order &amp; Transaction Records:</strong> Purchased SKUs, order status, invoice totals, and delivery instructions.</li>
        <li><strong>Consent &amp; Communication Data:</strong> Cookie preferences, newsletter subscriptions, and concierge inquiries.</li>
      </ul>
      <h2>2. How We Use Your Data</h2>
      <p>We process personal data strictly to fulfill orders, authenticate account sessions, deliver warranty support, publish verified product reviews, send optional collector dispatches, and comply with legal recordkeeping obligations.</p>
      <h2>3. Security Safeguards</h2>
      <p>All authentication tokens use signed JWTs inside <code>HttpOnly</code>, <code>SameSite=Lax</code> cookies. All database queries use parameterized SQLite bindings to prevent SQL injection, and HTTP security headers are enforced via Helmet.</p>
      <h2>4. Data Sharing</h2>
      <p>We never sell, rent, or trade your personal data to third-party brokers. Data is only processed by essential infrastructure (such as hosting and insured logistics partners) under strict confidentiality.</p>
      <h2>5. Your Rights</h2>
      <p>You may inspect, export, rectify, or permanently delete your account data at any time through our interactive <a href="/gdpr">GDPR Compliance Center</a>.</p>
    `,
  });
}

function renderCookiePage(req) {
  return renderLegalShell(req, {
    title: 'Cookie Policy',
    subtitle: 'Transparent inventory of cookies and local storage technologies used on MK Horology',
    canonicalPath: '/cookie-policy',
    metaDesc: 'Detailed Cookie Policy for MK Horology including strictly necessary, preference, analytics, and marketing cookie tables plus instant preference controls.',
    bodyHtml: `
      <p class="lead">Cookies are small text records stored by your browser to preserve secure sessions, shopping bag contents, and your privacy preferences. You can update your choices anytime using the button below.</p>
      <p><button type="button" onclick="MK.openCookieModal()" class="btn-gold !no-underline">Open Cookie Preference Center</button></p>
      <h2>Cookie Inventory</h2>
      <div class="editorial-table-wrap">
        <table>
          <thead><tr><th>Cookie / Key</th><th>Category</th><th>Purpose</th><th>Duration</th></tr></thead>
          <tbody>
            <tr><td><code>mk_token</code></td><td>Strictly Necessary</td><td>Signed HttpOnly JWT keeping your account securely authenticated.</td><td>7 days</td></tr>
            <tr><td><code>mk_cookie_consent</code></td><td>Strictly Necessary</td><td>Remembers your GDPR cookie consent selections.</td><td>12 months</td></tr>
            <tr><td><code>mk_guest_cart_v1</code></td><td>Preferences</td><td>Preserves guest shopping bag items in local storage before login.</td><td>Persistent</td></tr>
            <tr><td><code>mk_guest_wish_v1</code></td><td>Preferences</td><td>Saves guest wishlist selections locally before account sync.</td><td>Persistent</td></tr>
            <tr><td><code>_mk_analytics</code></td><td>Analytics (Opt-In)</td><td>Measures anonymized page speed and navigation quality.</td><td>90 days</td></tr>
            <tr><td><code>_mk_marketing</code></td><td>Marketing (Opt-In)</td><td>Personalizes limited-edition timepiece launch invitations.</td><td>90 days</td></tr>
          </tbody>
        </table>
      </div>
      <h2>Managing or Withdrawing Consent</h2>
      <p>Under the ePrivacy Directive and GDPR Article 7(3), you may withdraw optional cookie consent at any time as easily as you gave it—either via the Cookie Settings link in our footer or directly in your browser privacy settings.</p>
    `,
  });
}

function renderGdprPage(req) {
  const user = req.user;
  return renderLegalShell(req, {
    title: 'GDPR Compliance Center',
    subtitle: 'Exercise your European Union & UK General Data Protection Regulation rights',
    canonicalPath: '/gdpr',
    metaDesc: 'MK Horology GDPR Compliance Center: exercise your rights of access, rectification, data portability (JSON export), erasure, and cookie consent control.',
    bodyHtml: `
      <p class="lead">In alignment with the <strong>Digital Personal Data Protection (DPDP) Act, 2023 (India)</strong> and the General Data Protection Regulation (EU) 2016/679, MK Horology gives every visitor and registered collector direct control over their personal data.</p>
      <h2>Your Six Core GDPR Rights</h2>
      <ul>
        <li><strong>Right of Access (Art. 15):</strong> View every piece of profile, order, review, and consent data held for your account.</li>
        <li><strong>Right to Rectification (Art. 16):</strong> Update inaccurate contact details anytime in <a href="/account">My Account</a>.</li>
        <li><strong>Right to Erasure / “Be Forgotten” (Art. 17):</strong> Permanently erase your profile and anonymize historical order records.</li>
        <li><strong>Right to Restriction (Art. 18):</strong> Pause optional analytics or marketing processing instantly via Cookie Settings.</li>
        <li><strong>Right to Data Portability (Art. 20):</strong> Download a complete machine-readable JSON copy of your personal data.</li>
        <li><strong>Right to Object (Art. 21):</strong> Opt out of collector newsletter dispatches or marketing cookies at any moment.</li>
      </ul>

      <h2>Self-Service Data Tools</h2>
      <div class="not-prose grid sm:grid-cols-2 gap-5 my-6">
        <div class="luxury-card p-6 space-y-3">
          <h3 class="!mt-0 font-display text-2xl text-ivory">Export My Data (Art. 20)</h3>
          <p class="text-xs text-pewter leading-relaxed">Download your profile, orders, wishlist, reviews, and cookie consent audit log as structured JSON.</p>
          ${
            user
              ? `<a href="/api/auth/export-data" class="btn-gold !no-underline w-full">Download JSON Export</a>`
              : `<a href="/account?next=/gdpr" class="btn-outline-gold !no-underline w-full">Sign In to Export</a>`
          }
        </div>
        <div class="luxury-card p-6 space-y-3 border-red-400/20">
          <h3 class="!mt-0 font-display text-2xl text-ivory">Delete My Account (Art. 17)</h3>
          <p class="text-xs text-pewter leading-relaxed">Permanently erase your user profile, cart, and wishlist. Financial invoices are anonymized.</p>
          ${
            user && user.role !== 'admin'
              ? `<form id="gdpr-delete-form" class="space-y-2.5">
                  <input type="password" name="password" required placeholder="Confirm current password" class="mk-input text-xs">
                  <button type="submit" class="w-full py-2.5 px-4 text-xs uppercase tracking-widest border border-red-400/50 text-red-300 hover:bg-red-500/15 rounded-sm transition-colors">Permanently Erase Data</button>
                </form>`
              : user && user.role === 'admin'
                ? `<p class="text-xs text-gold-light">Protected administrator account cannot be self-erased.</p>`
                : `<a href="/account?next=/gdpr" class="btn-ghost !no-underline w-full">Sign In to Manage Erasure</a>`
          }
        </div>
      </div>

      <h2>Data Protection &amp; Grievance Officer (India)</h2>
      <p>To submit a formal privacy inquiry or grievance under the DPDP Act 2023 or GDPR, contact our Grievance Officer in Mumbai at <a href="mailto:privacy@mkhorology.in">privacy@mkhorology.in</a> or visit <a href="/contact">Concierge</a>.</p>
    `,
    extraScripts: `
      <script>
        document.getElementById('gdpr-delete-form')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          if (!confirm('Are you absolutely certain you want to permanently erase your MK Horology account? This cannot be undone.')) return;
          const password = e.target.password.value;
          try {
            const res = await MK.api('/api/auth/delete-account', { method: 'DELETE', body: { password } });
            MK.toast(res.message, 'success');
            setTimeout(() => window.location.href = '/', 1200);
          } catch (err) {
            MK.toast(err.message, 'error');
          }
        });
      </script>
    `,
  });
}

module.exports = { renderTermsPage, renderPrivacyPage, renderCookiePage, renderGdprPage };
