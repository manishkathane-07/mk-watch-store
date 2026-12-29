const { BRAND } = require('../config');
const { esc } = require('../utils/helpers');
const { renderSeoHead } = require('../utils/seo');

function renderLogo(size = 'md') {
  const iconClass =
    size === 'lg'
      ? 'w-11 h-11'
      : size === 'sm'
        ? 'w-7 h-7 sm:w-8 sm:h-8'
        : 'w-8 h-8 sm:w-[38px] sm:h-[38px]';
  const wordSize =
    size === 'lg'
      ? 'text-xl sm:text-2xl tracking-[0.18em] sm:tracking-[0.26em]'
      : size === 'sm'
        ? 'text-sm sm:text-base tracking-[0.14em] sm:tracking-[0.22em]'
        : 'text-[13px] sm:text-lg tracking-[0.14em] sm:tracking-[0.26em]';
  const subSize =
    size === 'sm'
      ? 'text-[7.5px] sm:text-[8.5px] tracking-[0.18em] sm:tracking-[0.3em]'
      : 'text-[7.5px] sm:text-[9px] tracking-[0.18em] sm:tracking-[0.34em]';
  return `
  <span class="inline-flex items-center gap-2 sm:gap-3 group select-none whitespace-nowrap">
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="${iconClass} shrink-0 transition-transform duration-500 group-hover:rotate-[15deg]" aria-hidden="true">
      <defs>
        <linearGradient id="mkEmblemGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F4E2BC"/>
          <stop offset="50%" stop-color="#D4AF6A"/>
          <stop offset="100%" stop-color="#9A7638"/>
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="#0E0E12" stroke="url(#mkEmblemGrad)" stroke-width="1.6"/>
      <circle cx="32" cy="32" r="23.5" stroke="url(#mkEmblemGrad)" stroke-width="0.7" stroke-dasharray="1.4 3"/>
      <line x1="32" y1="5" x2="32" y2="9" stroke="url(#mkEmblemGrad)" stroke-width="1.5"/>
      <line x1="32" y1="55" x2="32" y2="59" stroke="url(#mkEmblemGrad)" stroke-width="1.5"/>
      <line x1="5" y1="32" x2="9" y2="32" stroke="url(#mkEmblemGrad)" stroke-width="1.5"/>
      <line x1="55" y1="32" x2="59" y2="32" stroke="url(#mkEmblemGrad)" stroke-width="1.5"/>
      <path d="M17.5 42V22h3l7.3 12.4L35.1 22H38v20h-2.8V28.4L29 38.9h-2.4l-6.2-10.5V42h-2.9z" fill="url(#mkEmblemGrad)"/>
      <path d="M39.8 22h2.8v8.8l6.3-8.8h3.4l-7 9.4 7.5 10.6h-3.5l-5.8-8.5-0.9 1.2V42h-2.8V22z" fill="url(#mkEmblemGrad)"/>
    </svg>
    <span class="flex flex-col leading-none">
      <span class="font-crest ${wordSize} text-ivory font-semibold">MK <span class="text-gold-gradient font-normal hidden min-[370px]:inline">HOROLOGY</span></span>
      <span class="${subSize} text-[#9b968d] uppercase mt-1">Mumbai · Est. ${BRAND.founded}</span>
    </span>
  </span>`;
}

function renderLayout({ req, seo = {}, activeNav = '', content = '', pageScript = '' }) {
  const user = req.user || null;
  const navItems = [
    { href: '/', label: 'Home', key: 'home' },
    { href: '/watches', label: 'Collections', key: 'watches' },
    { href: '/blog', label: 'Journal', key: 'blog' },
    { href: '/about', label: 'Maison', key: 'about' },
    { href: '/contact', label: 'Concierge', key: 'contact' },
  ];

  const desktopNav = navItems
    .map(
      (n) =>
        `<a href="${n.href}" class="nav-link ${activeNav === n.key ? 'active' : ''}">${n.label}</a>`
    )
    .join('\n          ');

  const mobileNav = navItems
    .map(
      (n) =>
        `<a href="${n.href}" class="py-3 border-b border-white/5 text-sm uppercase tracking-[0.18em] ${activeNav === n.key ? 'text-[#f1dbb0]' : 'text-[#c9c4bb]'}">${n.label}</a>`
    )
    .join('\n      ');

  const bootState = JSON.stringify({
    user,
    currencySymbol: BRAND.currencySymbol,
    freeShippingThreshold: BRAND.freeShippingThreshold,
    policyVersion: BRAND.policyVersion,
  }).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  ${renderSeoHead(req, seo)}

  <!-- Google Fonts: Cormorant Garamond, Cinzel, Plus Jakarta Sans, JetBrains Mono -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">

  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            obsidian: '#09090B',
            surface: '#111115',
            elevated: '#17171D',
            gold: {
              light: '#F1DBB0',
              DEFAULT: '#D4AF6A',
              deep: '#9D7939'
            },
            ivory: '#F6F3EC',
            pewter: '#A49F96'
          },
          fontFamily: {
            display: ['Cormorant Garamond', 'Georgia', 'serif'],
            crest: ['Cinzel', 'Georgia', 'serif'],
            sans: ['Plus Jakarta Sans', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace']
          }
        }
      }
    };
  </script>

  <link rel="stylesheet" href="/css/styles.css">
</head>
<body class="bg-obsidian text-ivory antialiased">
  <div id="scroll-progress" aria-hidden="true"></div>

  <!-- Top Announcement Bar -->
  <div class="w-full bg-[#0e0c09] border-b border-gold/15 text-[10px] sm:text-[11px] tracking-[0.1em] sm:tracking-[0.16em] uppercase text-center py-2 px-3 text-pewter leading-snug">
    <span class="hidden sm:inline">Complimentary insured pan-India shipping above ₹25,000 · </span><span class="sm:hidden">Free insured delivery ₹25k+ · </span>Use code <strong class="text-gold-light font-semibold">MK10</strong> for 10% off
  </div>

  <!-- Sticky Luxury Navbar -->
  <header id="site-header" class="sticky top-0 z-50 w-full border-b border-white/5 bg-obsidian/80 backdrop-blur-md">
    <div class="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
      <a href="/" aria-label="MK Horology Home" class="shrink-0 min-w-0">
        ${renderLogo('md')}
      </a>

      <nav class="hidden lg:flex items-center gap-8" aria-label="Primary Navigation">
        ${desktopNav}
      </nav>

      <div class="flex items-center gap-0.5 sm:gap-2.5 shrink-0">
        <!-- Search Trigger -->
        <button type="button" onclick="MK.openSearch()" class="p-1.5 sm:p-2 text-pewter hover:text-gold-light transition-colors" aria-label="Search watches">
          <svg class="w-[19px] h-[19px] sm:w-5 sm:h-5" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        </button>

        <!-- Wishlist (desktop/tablet; also in mobile menu drawer) -->
        <a href="/wishlist" class="hidden sm:inline-flex relative p-2 text-pewter hover:text-gold-light transition-colors" aria-label="Wishlist">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.35-9.5-8.5C.8 9.05 2.7 5.5 6.3 5.5c2 0 3.4 1.05 4.2 2.2.8-1.15 2.2-2.2 4.2-2.2 3.6 0 5.5 3.55 3.8 7-2 4.15-9.5 8.5-9.5 8.5z" stroke-linejoin="round"/></svg>
          <span id="nav-wishlist-badge" class="hidden absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-gold text-[#0b0a08] text-[10px] font-bold flex items-center justify-center">0</span>
        </a>

        <!-- Cart Drawer Trigger -->
        <button type="button" onclick="MK.openCartDrawer()" class="relative p-1.5 sm:p-2 text-pewter hover:text-gold-light transition-colors" aria-label="Shopping Bag">
          <svg class="w-[19px] h-[19px] sm:w-5 sm:h-5" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><path d="M6 7h12l1.2 13H4.8L6 7z" stroke-linejoin="round"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>
          <span id="nav-cart-badge" class="hidden absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-gold text-[#0b0a08] text-[9px] font-bold flex items-center justify-center">0</span>
        </button>

        <!-- Account / Admin -->
        ${
          user && user.role === 'admin'
            ? `<a href="/admin" class="hidden sm:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] px-3 py-1.5 border border-gold/40 text-gold-light hover:bg-gold/10 rounded-sm transition-colors">Admin</a>`
            : ''
        }
        <a href="/account" class="p-1.5 sm:p-2 text-pewter hover:text-gold-light transition-colors flex items-center gap-2" aria-label="My Account">
          <svg class="w-[19px] h-[19px] sm:w-5 sm:h-5" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0" stroke-linecap="round"/></svg>
          ${user ? `<span class="hidden xl:inline text-xs text-gold-light tracking-wide max-w-[110px] truncate">${esc(user.name.split(' ')[0])}</span>` : ''}
        </a>

        <!-- Mobile Menu Button -->
        <button type="button" onclick="MK.toggleMobileMenu()" class="lg:hidden p-1.5 sm:p-2 text-pewter hover:text-gold-light" aria-label="Open menu">
          <svg class="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round"/></svg>
        </button>
      </div>
    </div>
  </header>

  <!-- Mobile Navigation Drawer -->
  <div id="mobile-menu-backdrop" onclick="MK.toggleMobileMenu(false)" class="backdrop-fade fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"></div>
  <aside id="mobile-menu" class="drawer-panel fixed top-0 right-0 z-[60] h-[100dvh] w-[min(86vw,320px)] bg-[#0e0e12] border-l border-gold/20 p-6 flex flex-col overflow-y-auto">
    <div class="flex items-center justify-between mb-8">
      ${renderLogo('sm')}
      <button type="button" onclick="MK.toggleMobileMenu(false)" class="text-pewter hover:text-white p-1" aria-label="Close menu">✕</button>
    </div>
    <nav class="flex flex-col">
      ${mobileNav}
      <a href="/cart" class="py-3 border-b border-white/5 text-sm uppercase tracking-[0.18em] text-[#c9c4bb]">Shopping Bag</a>
      <a href="/wishlist" class="py-3 border-b border-white/5 text-sm uppercase tracking-[0.18em] text-[#c9c4bb]">Wishlist</a>
      <a href="/account" class="py-3 border-b border-white/5 text-sm uppercase tracking-[0.18em] text-[#c9c4bb]">${user ? 'My Account' : 'Sign In / Register'}</a>
      ${user && user.role === 'admin' ? `<a href="/admin" class="py-3 border-b border-white/5 text-sm uppercase tracking-[0.18em] text-gold-light">Admin Dashboard</a>` : ''}
    </nav>
    <div class="mt-auto pt-6 text-xs text-muted">
      <p>${BRAND.phone}</p>
      <p class="mt-1">${BRAND.email}</p>
    </div>
  </aside>

  <!-- Search Overlay -->
  <div id="search-modal" class="backdrop-fade fixed inset-0 z-[70] bg-black/85 backdrop-blur-md flex items-start justify-center pt-6 sm:pt-24 px-3 sm:px-4">
    <div class="w-full max-w-2xl bg-[#111116] border border-gold/25 rounded-sm p-4 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto">
      <div class="flex items-center justify-between mb-3.5 sm:mb-4">
        <span class="text-xs uppercase tracking-[0.2em] text-gold-light">Search the MK Vault</span>
        <button type="button" onclick="MK.closeSearch()" class="text-pewter hover:text-white text-lg" aria-label="Close search">✕</button>
      </div>
      <form onsubmit="MK.handleSearchSubmit(event)" class="flex flex-col sm:flex-row gap-2 sm:relative sm:block">
        <input id="global-search-input" type="search" placeholder="Search chronograph, diver, GMT..." class="mk-input sm:pr-28 text-base py-3 sm:py-3.5" autocomplete="off">
        <button type="submit" class="btn-gold !py-2.5 !px-5 sm:absolute sm:right-1.5 sm:top-1/2 sm:-translate-y-1/2">Search</button>
      </form>
      <div id="search-live-results" class="mt-5 grid gap-3 max-h-[55vh] overflow-y-auto"></div>
      <div class="mt-4 pt-4 border-t border-white/5 flex flex-wrap gap-2 text-xs text-pewter">
        <span class="mr-1">Popular:</span>
        <a href="/watches?category=Chronograph" class="px-2.5 py-1 border border-white/10 hover:border-gold/40 rounded-sm">Chronograph</a>
        <a href="/watches?category=Diver" class="px-2.5 py-1 border border-white/10 hover:border-gold/40 rounded-sm">Diver 300M</a>
        <a href="/watches?category=Automatic" class="px-2.5 py-1 border border-white/10 hover:border-gold/40 rounded-sm">Skeleton</a>
        <a href="/watches?category=GMT" class="px-2.5 py-1 border border-white/10 hover:border-gold/40 rounded-sm">GMT</a>
        <a href="/watches?category=Women" class="px-2.5 py-1 border border-white/10 hover:border-gold/40 rounded-sm">Women</a>
      </div>
    </div>
  </div>

  <!-- Slide-over Shopping Bag Drawer -->
  <div id="cart-drawer-backdrop" onclick="MK.closeCartDrawer()" class="backdrop-fade fixed inset-0 z-[65] bg-black/75 backdrop-blur-sm"></div>
  <aside id="cart-drawer" class="drawer-panel fixed top-0 right-0 z-[70] h-[100dvh] w-full max-w-md bg-[#0e0e13] border-l border-gold/25 flex flex-col">
    <div class="px-4 sm:px-6 py-4 sm:py-5 border-b border-white/10 flex items-center justify-between">
      <div>
        <h2 class="font-display text-2xl text-ivory">Your Vault Bag</h2>
        <p id="drawer-bag-subtitle" class="text-xs text-pewter tracking-wide">0 timepieces selected</p>
      </div>
      <button type="button" onclick="MK.closeCartDrawer()" class="text-pewter hover:text-white text-xl p-1" aria-label="Close bag">✕</button>
    </div>
    <div id="drawer-cart-items" class="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4"></div>
    <div class="px-4 sm:px-6 py-4 sm:py-5 border-t border-white/10 bg-[#0b0b0f] space-y-3">
      <div class="flex items-center justify-between text-sm">
        <span class="text-pewter uppercase tracking-[0.14em] text-xs">Estimated Subtotal</span>
        <span id="drawer-cart-subtotal" class="font-mono-num text-lg text-gold-light">₹0</span>
      </div>
      <p class="text-[11px] text-muted">Insured pan-India shipping &amp; 18% GST calculated at checkout.</p>
      <div class="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1">
        <a href="/cart" class="btn-outline-gold !py-3 !px-3">View Bag</a>
        <a href="/checkout" class="btn-gold !py-3 !px-3">Checkout</a>
      </div>
    </div>
  </aside>

  <!-- Quick View Modal -->
  <div id="quickview-modal" class="backdrop-fade fixed inset-0 z-[75] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
    <div class="w-full max-w-3xl max-h-[90dvh] overflow-y-auto bg-[#101015] border border-gold/25 rounded-sm shadow-2xl relative">
      <button type="button" onclick="MK.closeQuickView()" class="sticky sm:absolute top-3 right-3 float-right sm:float-none z-10 w-9 h-9 rounded-full bg-black/75 border border-white/15 text-ivory hover:text-gold-light mr-3 mt-3 sm:mr-0 sm:mt-0" aria-label="Close quick view">✕</button>
      <div id="quickview-content" class="grid md:grid-cols-2 clear-both"></div>
    </div>
  </div>

  <!-- Main Content -->
  <main id="main-content" class="min-h-[60vh]">
    ${content}
  </main>

  <!-- Grand Luxury Footer -->
  <footer class="mt-16 sm:mt-24 border-t border-gold/15 bg-[#070709] w-full overflow-x-clip">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-9 sm:gap-12">
        <!-- Brand Column -->
        <div class="lg:col-span-4 space-y-5">
          ${renderLogo('md')}
          <p class="text-sm text-pewter leading-relaxed max-w-sm">
            Crafting precision mechanical luxury timepieces for India since ${BRAND.founded}. Every MK watch is individually regulated, sapphire-armored, GST-invoiced, and backed by our pan-India collector warranty.
          </p>
          <div class="flex items-center gap-3 text-pewter">
            <a href="/sitemap.xml" class="text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 border border-white/10 hover:border-gold/40 rounded-sm">Sitemap</a>
            <a href="/robots.txt" class="text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 border border-white/10 hover:border-gold/40 rounded-sm">Robots</a>
            <a href="/gdpr" class="text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 border border-white/10 hover:border-gold/40 rounded-sm">GDPR</a>
          </div>
        </div>

        <!-- Collections -->
        <div class="lg:col-span-2">
          <h3 class="text-xs uppercase tracking-[0.2em] text-gold-light mb-4 font-semibold">Collections</h3>
          <ul class="space-y-2.5 text-sm text-pewter">
            <li><a href="/watches" class="hover:text-ivory transition-colors">All Timepieces</a></li>
            <li><a href="/watches?category=Chronograph" class="hover:text-ivory transition-colors">Chronographs</a></li>
            <li><a href="/watches?category=Diver" class="hover:text-ivory transition-colors">Diver 300M</a></li>
            <li><a href="/watches?category=Automatic" class="hover:text-ivory transition-colors">Skeleton Automatic</a></li>
            <li><a href="/watches?category=GMT" class="hover:text-ivory transition-colors">Meridian GMT</a></li>
            <li><a href="/watches?category=Women" class="hover:text-ivory transition-colors">Women’s Atelier</a></li>
          </ul>
        </div>

        <!-- Maison & Legal -->
        <div class="lg:col-span-3">
          <h3 class="text-xs uppercase tracking-[0.2em] text-gold-light mb-4 font-semibold">Maison &amp; Legal</h3>
          <ul class="space-y-2.5 text-sm text-pewter">
            <li><a href="/about" class="hover:text-ivory transition-colors">Our Heritage</a></li>
            <li><a href="/blog" class="hover:text-ivory transition-colors">Horology Journal (6 Guides)</a></li>
            <li><a href="/contact" class="hover:text-ivory transition-colors">Concierge &amp; Service</a></li>
            <li><a href="/terms-and-conditions" class="hover:text-ivory transition-colors">Terms &amp; Conditions</a></li>
            <li><a href="/privacy-policy" class="hover:text-ivory transition-colors">Privacy Policy</a></li>
            <li><a href="/cookie-policy" class="hover:text-ivory transition-colors">Cookie Policy</a></li>
            <li><a href="/gdpr" class="hover:text-ivory transition-colors">GDPR Compliance</a></li>
            <li><button type="button" onclick="MK.openCookieModal()" class="hover:text-gold-light transition-colors text-left">Cookie Settings</button></li>
          </ul>
        </div>

        <!-- Newsletter -->
        <div class="lg:col-span-3">
          <h3 class="text-xs uppercase tracking-[0.2em] text-gold-light mb-4 font-semibold">Private Dispatch</h3>
          <p class="text-sm text-pewter leading-relaxed mb-4">Receive early access to numbered collector releases and Indian horology essays.</p>
          <form onsubmit="MK.submitNewsletter(event, 'footer')" class="space-y-2.5">
            <input type="email" name="email" required placeholder="aarav@example.in" class="mk-input text-sm" aria-label="Email address">
            <button type="submit" class="btn-gold w-full !py-2.5">Subscribe</button>
          </form>
          <p class="text-[11px] text-muted mt-3">By subscribing you accept our <a href="/privacy-policy" class="underline hover:text-gold-light">Privacy Policy</a>.</p>
        </div>
      </div>

      <div class="gold-divider my-10"></div>

      <div class="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
        <p>© ${new Date().getFullYear()} ${BRAND.fullName} India. All rights reserved. Mumbai · New Delhi · Bengaluru.</p>
        <div class="flex items-center gap-5">
          <span>Demo Admin: <code class="text-pewter">admin@gmail.com</code></span>
          <a href="/account" class="hover:text-gold-light">Account</a>
          <a href="/admin" class="hover:text-gold-light">Admin</a>
        </div>
      </div>
    </div>
  </footer>

  <!-- Toast Container -->
  <div id="toast-container" class="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-[95] flex flex-col gap-2.5 sm:max-w-sm pointer-events-none"></div>

  <!-- GDPR Cookie Consent Banner -->
  <div id="cookie-banner" class="hidden fixed bottom-3 left-3 right-3 sm:bottom-5 sm:left-6 sm:right-auto sm:max-w-xl z-[90] bg-[#101015]/95 backdrop-blur-xl border border-gold/35 rounded-sm p-4 sm:p-5 shadow-2xl">
    <div class="flex items-start gap-3">
      <div class="hidden sm:flex w-9 h-9 rounded-full bg-gold/10 border border-gold/30 items-center justify-center shrink-0 text-gold-light">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9 4 4 0 0 1-5-5 4 4 0 0 1-4-4z"/><circle cx="9" cy="11" r="1"/><circle cx="14" cy="15" r="1"/><circle cx="9" cy="16" r="1"/></svg>
      </div>
      <div class="space-y-3 flex-1 min-w-0">
        <div>
          <h3 class="font-display text-lg sm:text-xl text-ivory leading-tight">Your Privacy &amp; Cookie Preferences</h3>
          <p class="text-[11px] sm:text-xs text-pewter leading-relaxed mt-1">
            MK Horology uses essential cookies for secure login, shopping bag persistence, and DPDP/GDPR compliance. Read our <a href="/cookie-policy" class="text-gold-light underline">Cookie Policy</a> &amp; <a href="/gdpr" class="text-gold-light underline">Privacy Rights</a>.
          </p>
        </div>
        <div class="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          <button type="button" onclick="MK.saveCookieConsent({preferences:true,analytics:true,marketing:true})" class="btn-gold !py-2 !px-3 !text-[10px] sm:!text-[11px] col-span-2 sm:col-span-1">Accept All</button>
          <button type="button" onclick="MK.saveCookieConsent({preferences:false,analytics:false,marketing:false})" class="btn-ghost !py-2 !px-3 !text-[10px] sm:!text-[11px]">Essential Only</button>
          <button type="button" onclick="MK.openCookieModal()" class="btn-outline-gold !py-2 !px-3 !text-[10px] sm:!text-[11px]">Customize</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Cookie Preferences Modal -->
  <div id="cookie-modal" class="backdrop-fade fixed inset-0 z-[92] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
    <div class="w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-[#101016] border border-gold/30 rounded-sm p-5 sm:p-6 shadow-2xl space-y-5">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h2 class="font-display text-2xl text-ivory">Cookie Preference Center</h2>
          <p class="text-xs text-pewter mt-1">GDPR Article 7 &amp; ePrivacy compliant consent settings (Policy v${BRAND.policyVersion}).</p>
        </div>
        <button type="button" onclick="MK.closeCookieModal()" class="text-pewter hover:text-white text-xl">✕</button>
      </div>
      <div class="space-y-3 divide-y divide-white/5">
        <div class="pt-3 first:pt-0 flex items-start justify-between gap-4">
          <div>
            <p class="text-sm font-semibold text-ivory">Strictly Necessary Cookies</p>
            <p class="text-xs text-pewter mt-0.5">Required for login sessions, CSRF/JWT security, cart, and saving your cookie consent choice.</p>
          </div>
          <label class="mk-switch"><input type="checkbox" checked disabled><span class="mk-slider"></span></label>
        </div>
        <div class="pt-3 flex items-start justify-between gap-4">
          <div>
            <p class="text-sm font-semibold text-ivory">Preferences Cookies</p>
            <p class="text-xs text-pewter mt-0.5">Remember your preferred sorting, currency display, and recently viewed timepieces.</p>
          </div>
          <label class="mk-switch"><input id="cookie-pref-toggle" type="checkbox" checked><span class="mk-slider"></span></label>
        </div>
        <div class="pt-3 flex items-start justify-between gap-4">
          <div>
            <p class="text-sm font-semibold text-ivory">Analytics Cookies</p>
            <p class="text-xs text-pewter mt-0.5">Anonymized insights that help us improve navigation speed, search accuracy, and Core Web Vitals.</p>
          </div>
          <label class="mk-switch"><input id="cookie-analytics-toggle" type="checkbox"><span class="mk-slider"></span></label>
        </div>
        <div class="pt-3 flex items-start justify-between gap-4">
          <div>
            <p class="text-sm font-semibold text-ivory">Marketing Cookies</p>
            <p class="text-xs text-pewter mt-0.5">Used to share tailored limited-edition timepiece launches and collector invitations.</p>
          </div>
          <label class="mk-switch"><input id="cookie-marketing-toggle" type="checkbox"><span class="mk-slider"></span></label>
        </div>
      </div>
      <div class="flex flex-wrap justify-end gap-2 pt-2 border-t border-white/10">
        <button type="button" onclick="MK.saveCookieConsent({preferences:false,analytics:false,marketing:false})" class="btn-ghost !py-2">Reject Optional</button>
        <button type="button" onclick="MK.saveCookieFromModal()" class="btn-outline-gold !py-2">Save Preferences</button>
        <button type="button" onclick="MK.saveCookieConsent({preferences:true,analytics:true,marketing:true})" class="btn-gold !py-2">Accept All</button>
      </div>
    </div>
  </div>

  <script>window.__MK_BOOT__ = ${bootState};</script>
  <script src="/js/app.js"></script>
  ${pageScript ? `<script src="${pageScript}"></script>` : ''}
</body>
</html>`;
}

module.exports = { renderLayout, renderLogo };
