const bcrypt = require('bcryptjs');

const SEED_PRODUCTS = [
  {
    sku: 'MK-AU-4101',
    slug: 'mk-aurelia-chronograph-rose-gold',
    name: 'MK Aurelia Chronograph',
    subtitle: 'Automatic Column-Wheel · 18k Rose Gold Bezel',
    category: 'Chronograph',
    collection: 'Aurelia Heritage',
    movement: 'Automatic',
    price: 199990,
    compare_price: 239990,
    stock: 14,
    badge: 'Bestseller',
    featured: 1,
    rating: 4.9,
    review_count: 3,
    image: '/images/watch-aurelia-chrono.jpg',
    gallery_json: JSON.stringify(['/images/watch-aurelia-chrono.jpg', '/images/hero-watch.jpg']),
    description:
      'Engineered for discerning Indian collectors who demand effortless mechanical precision, the MK Aurelia Chronograph marries a brushed 316L stainless-steel chassis with an 18k rose-gold tachymeter bezel. Beneath the domed anti-reflective sapphire crystal sits a velvety midnight sunburst dial framed by three recessed chronograph subdials and hand-applied luminous indices.',
    highlights_json: JSON.stringify([
      'In-house MK-8801 automatic column-wheel chronograph movement',
      '68-hour power reserve with hacking seconds hand',
      'Hand-stitched espresso alligator-grain leather strap with deployant clasp',
      'Complimentary GST invoice & insured delivery across India',
    ]),
    case_diameter: '41 mm',
    case_material: '316L Steel & 18k Rose Gold',
    strap_material: 'Alligator Leather',
    water_resistance: '100 m / 10 ATM',
    crystal: 'Domed Anti-reflective Sapphire',
    power_reserve: '68 Hours',
    warranty: '5 Years Pan-India & Global',
    meta_title: 'MK Aurelia Chronograph — Luxury Rose Gold Automatic Watch India | MK Horology',
    meta_description:
      'Shop MK Aurelia Chronograph at ₹1,99,990. Automatic column-wheel movement, 18k rose gold tachymeter bezel, sapphire crystal, 68-hour reserve, and free insured pan-India delivery.',
    meta_keywords: 'MK Aurelia Chronograph India, luxury chronograph watch INR, rose gold automatic watch Mumbai, men luxury watches India',
  },
  {
    sku: 'MK-SV-4202',
    slug: 'mk-sovereign-diver-300m-emerald',
    name: 'MK Sovereign Diver 300M',
    subtitle: 'Ceramic Bezel · Grade-5 Titanium',
    category: 'Diver',
    collection: 'Sovereign Abyss',
    movement: 'Automatic',
    price: 154990,
    compare_price: 179990,
    stock: 19,
    badge: 'New Arrival',
    featured: 1,
    rating: 4.9,
    review_count: 2,
    image: '/images/watch-sovereign-diver.jpg',
    gallery_json: JSON.stringify(['/images/watch-sovereign-diver.jpg', '/images/watch-meridian-gmt.jpg']),
    description:
      'Built for Goa coastal escapes and black-tie evenings in Mumbai alike, the MK Sovereign Diver 300M pairs a whisper-light grade-5 brushed titanium case with an emerald-green sunburst dial and a razor-crisp 120-click unidirectional ceramic bezel. Super-LumiNova BGW9 indices glow vibrantly for hours beneath the surface.',
    highlights_json: JSON.stringify([
      'ISO 6425 inspired 300m water resistance with screw-down crown',
      'Scratch-proof matte black zirconium ceramic rotating bezel',
      'Quick-adjust diver extension clasp on solid titanium bracelet',
      'Anti-magnetic soft-iron inner cage rated to 4,800 A/m',
    ]),
    case_diameter: '42 mm',
    case_material: 'Grade-5 Brushed Titanium',
    strap_material: 'Titanium Bracelet',
    water_resistance: '300 m / 30 ATM',
    crystal: 'Flat Sapphire with Inner AR',
    power_reserve: '70 Hours',
    warranty: '5 Years Pan-India & Global',
    meta_title: 'MK Sovereign Diver 300M — Emerald Titanium Dive Watch India | MK Horology',
    meta_description:
      'Explore MK Sovereign Diver 300M at ₹1,54,990. Emerald sunburst dial, ceramic bezel, titanium bracelet, 300m water resistance & insured pan-India courier.',
    meta_keywords: 'luxury dive watch India, 300m automatic diver INR, emerald dial watch, titanium diver watch MK',
  },
  {
    sku: 'MK-NC-4104',
    slug: 'mk-nocturne-skeleton-tourbillon',
    name: 'MK Nocturne Skeleton',
    subtitle: 'Open-Worked Calibre · DLC Titanium Noir',
    category: 'Automatic',
    collection: 'Nocturne Avant-Garde',
    movement: 'Automatic',
    price: 324990,
    compare_price: 369990,
    stock: 6,
    badge: 'Collector Edition',
    featured: 1,
    rating: 5.0,
    review_count: 2,
    image: '/images/watch-nocturne-skeleton.jpg',
    gallery_json: JSON.stringify(['/images/watch-nocturne-skeleton.jpg', '/images/hero-watch.jpg']),
    description:
      'A kinetic sculpture for the wrist. The MK Nocturne Skeleton exposes 218 hand-beveled bridges, gold-plated gear trains, and a suspended balance wheel beating at 28,800 vibrations per hour inside a featherweight DLC-coated matte black titanium case.',
    highlights_json: JSON.stringify([
      'Open-worked mechanical skeleton calibre with dual mainspring barrels',
      '80-hour extended power reserve visible from the dial side',
      'Scratch-resistant matte obsidian DLC titanium architecture',
      'Limited collector allocation of 250 numbered pieces annually',
    ]),
    case_diameter: '41.5 mm',
    case_material: 'DLC Black Titanium',
    strap_material: 'Italian Leather',
    water_resistance: '50 m / 5 ATM',
    crystal: 'Dual Anti-reflective Sapphire',
    power_reserve: '80 Hours',
    warranty: '7 Years Collector Warranty',
    meta_title: 'MK Nocturne Skeleton — Open-Worked Luxury Automatic Watch India | MK Horology',
    meta_description:
      'Experience MK Nocturne Skeleton at ₹3,24,990. DLC titanium case, 80-hour power reserve, exposed golden gear train, and 7-year pan-India warranty.',
    meta_keywords: 'skeleton luxury watch India, open worked automatic watch INR, titanium skeleton timepiece, MK Nocturne',
  },
  {
    sku: 'MK-MR-4005',
    slug: 'mk-meridian-gmt-dual-time',
    name: 'MK Meridian GMT',
    subtitle: 'True Flyer GMT · Bronze & Obsidian Bezel',
    category: 'GMT',
    collection: 'Meridian Voyager',
    movement: 'GMT Automatic',
    price: 144990,
    compare_price: 164990,
    stock: 16,
    badge: 'Popular',
    featured: 1,
    rating: 4.8,
    review_count: 2,
    image: '/images/watch-meridian-gmt.jpg',
    gallery_json: JSON.stringify(['/images/watch-meridian-gmt.jpg', '/images/watch-sovereign-diver.jpg']),
    description:
      'Designed for Indian founders and global travelers flying between Mumbai, Dubai, Singapore, and London, the MK Meridian GMT tracks three time zones simultaneously via its jumping local hour hand and two-tone bronze-and-obsidian 24-hour ceramic bezel.',
    highlights_json: JSON.stringify([
      'True flyer GMT complication with jumping local hour hand',
      'Two-tone day/night bronze-gold & black ceramic 24-hour bezel',
      'Deep maritime navy sunburst dial paired with gilt GMT arrow hand',
      'Five-link brushed and polished Jubilee-style steel bracelet',
    ]),
    case_diameter: '40 mm',
    case_material: '316L Stainless Steel',
    strap_material: 'Stainless Steel Bracelet',
    water_resistance: '150 m / 15 ATM',
    crystal: 'Sapphire with AR Coating',
    power_reserve: '72 Hours',
    warranty: '5 Years Pan-India & Global',
    meta_title: 'MK Meridian GMT — Dual Time Zone Luxury Travel Watch India | MK Horology',
    meta_description:
      'Track IST and global time zones effortlessly with MK Meridian GMT at ₹1,44,990. Bronze-black ceramic bezel, navy dial, 72-hour reserve, and Jubilee bracelet.',
    meta_keywords: 'GMT luxury watch India, dual time zone watch INR, traveler automatic watch, MK Meridian GMT',
  },
  {
    sku: 'MK-CL-3206',
    slug: 'mk-celeste-mother-of-pearl-women',
    name: 'MK Céleste Pavé 32',
    subtitle: 'Mother-of-Pearl · Rose Gold Milanese',
    category: 'Women',
    collection: 'Céleste Atelier',
    movement: 'Quartz',
    price: 109990,
    compare_price: 124990,
    stock: 22,
    badge: 'Festive Favorite',
    featured: 1,
    rating: 4.9,
    review_count: 2,
    image: '/images/watch-celeste-women.jpg',
    gallery_json: JSON.stringify(['/images/watch-celeste-women.jpg', '/images/watch-aurelia-chrono.jpg']),
    description:
      'Radiating timeless elegance for weddings, Diwali galas, and evening soirées, the MK Céleste Pavé 32 frames a natural iridescent mother-of-pearl dial with 48 precision-set ethical diamond accents along its petite 32 mm rose-gold bezel. A fluid Milanese mesh bracelet drapes effortlessly around the wrist.',
    highlights_json: JSON.stringify([
      'High-accuracy gold-plated quartz movement',
      '48 VVS-clarity lab-grown diamond bezel accents (0.52 ct tw)',
      'Unique natural mother-of-pearl dial shimmer on every piece',
      'Tool-free interchangeable rose-gold Milanese mesh bracelet',
    ]),
    case_diameter: '32 mm',
    case_material: '18k Rose Gold PVD Steel',
    strap_material: 'Rose Gold Milanese Mesh',
    water_resistance: '50 m / 5 ATM',
    crystal: 'Scratch-Resistant Sapphire',
    power_reserve: '42-Month Battery',
    warranty: '5 Years Pan-India & Global',
    meta_title: 'MK Céleste Pavé 32 — Luxury Women Rose Gold Watch India | MK Horology',
    meta_description:
      'Shop MK Céleste Pavé 32 at ₹1,09,990. Natural mother-of-pearl dial, diamond-set rose gold bezel, sapphire crystal, and Milanese mesh bracelet.',
    meta_keywords: 'women luxury watch India, rose gold ladies watch INR, wedding gift watch, diamond bezel watch',
  },
  {
    sku: 'MK-IM-4006',
    slug: 'mk-imperial-fluted-obsidian',
    name: 'MK Imperial Fluted Noir',
    subtitle: 'Fluted 18k Gold Bezel · Tri-Compax Dress Chrono',
    category: 'Dress',
    collection: 'Imperial Heritage',
    movement: 'Automatic',
    price: 249990,
    compare_price: 284990,
    stock: 7,
    badge: 'Flagship Icon',
    featured: 1,
    rating: 5.0,
    review_count: 2,
    image: '/images/hero-watch.jpg',
    gallery_json: JSON.stringify(['/images/hero-watch.jpg', '/images/watch-aurelia-chrono.jpg']),
    description:
      'The flagship silhouette of MK Horology India. Sculpted with a razor-faceted fluted 18k champagne-gold bezel framing a velvety matte obsidian tri-compax dial, the MK Imperial Fluted Noir transitions effortlessly from boardrooms in BKC to royal destination weddings.',
    highlights_json: JSON.stringify([
      'Signature coin-edge fluted 18k champagne-gold bezel',
      'Velvet matte obsidian tri-compax chronograph dial',
      'Hand-applied faceted baton indices with warm gilt minute track',
      'Individually regulated over 7 days in 5 positions at our Mumbai Atelier',
    ]),
    case_diameter: '40 mm',
    case_material: 'Brushed Steel & 18k Gold',
    strap_material: 'Italian Leather',
    water_resistance: '100 m / 10 ATM',
    crystal: 'Box-Domed Anti-reflective Sapphire',
    power_reserve: '70 Hours',
    warranty: '5 Years Pan-India & Global',
    meta_title: 'MK Imperial Fluted Noir — Gold Bezel Luxury Chronograph India | MK Horology',
    meta_description:
      'Discover flagship MK Imperial Fluted Noir at ₹2,49,990. Fluted 18k champagne-gold bezel, obsidian dial, sapphire dome crystal, and 70-hour automatic calibre.',
    meta_keywords: 'fluted bezel luxury watch India, gold dress chronograph INR, obsidian dial watch, MK Imperial Mumbai',
  },
];

const SEED_BLOGS = [
  {
    slug: 'how-to-choose-a-luxury-watch-buyers-guide',
    title: 'How to Choose a Luxury Watch in India: The Complete 2026 Buyer’s Guide',
    excerpt:
      'From case sizing and movement architecture to sapphire crystals, GST invoicing, and wedding versatility — the exact framework Indian collectors use before investing.',
    category: 'Buyer Guides',
    tags: 'luxury watch guide India,how to buy a watch,watch sizing,INR luxury watches,MK Horology',
    author: 'Rohan Kulkarni',
    author_role: 'Head of Horology, Mumbai',
    read_time: '8 min read',
    image: '/images/hero-watch.jpg',
    featured: 1,
    meta_title: 'How to Choose a Luxury Watch in India: 2026 Buyer’s Guide | MK Horology',
    meta_description:
      'Expert 2026 buyer’s guide on choosing your first or next luxury watch in India. Compare movements, case sizes, water resistance, ₹ budgets, and warranties.',
    meta_keywords: 'how to choose a luxury watch India, luxury watch buyers guide 2026, best luxury watches under 2 lakh, automatic watch sizing',
    faq_json: JSON.stringify([
      {
        q: 'What is the ideal case size for a luxury watch?',
        a: 'Most Indian wrists between 6.25 and 7.2 inches pair best with 38 mm to 41 mm cases. Dress watches wear best slightly smaller (36–40 mm), while dive and chronograph models wear naturally at 40–42 mm.',
      },
      {
        q: 'What budget should I plan for a first mechanical luxury watch in India?',
        a: 'True collector-grade automatic timepieces with sapphire crystal, 68+ hour reserves, and 5-year service warranties typically begin between ₹1,00,000 and ₹2,50,000 (inclusive of GST invoicing).',
      },
      {
        q: 'Does sapphire crystal really matter?',
        a: 'Yes. Sapphire ranks 9 on the Mohs hardness scale—second only to diamond—ensuring your dial stays razor clear and scratch-free for decades even in humid, dusty climates.',
      },
    ]),
    content_html: `
      <p class="lead">Purchasing a luxury timepiece is far more personal than buying an accessory—it celebrates career milestones, weddings, and family legacies across generations. Yet with chronographs, divers, GMTs, and fluted dress icons competing for attention, choosing wisely starts with five fundamentals.</p>

      <h2>1. Match the Watch Category to Your Daily Wardrobe</h2>
      <p>Start by honestly assessing where your timepiece will spend 80% of its life:</p>
      <ul>
        <li><strong>Boardroom, Sherwani &amp; Black Tie:</strong> Slim fluted silhouettes with clean leather straps like the <a href="/watches/mk-imperial-fluted-obsidian">MK Imperial Fluted Noir</a> (₹2,49,990) pair seamlessly with tailored suits and bandhgalas.</li>
        <li><strong>Everyday &amp; Travel Versatility:</strong> A sporty dual-time timepiece such as the <a href="/watches/mk-meridian-gmt-dual-time">MK Meridian GMT</a> (₹1,44,990) tracks IST alongside Dubai or London effortlessly.</li>
        <li><strong>Coastal &amp; Weekend Living:</strong> Look for ceramic bezels, screw-down crowns, and 300m ratings like the <a href="/watches/mk-sovereign-diver-300m-emerald">MK Sovereign Diver 300M</a> (₹1,54,990).</li>
      </ul>

      <h2>2. Understand Case Proportions (Not Just Diameter)</h2>
      <p>Case diameter alone can mislead. Equally critical is the <strong>lug-to-lug length</strong>—the vertical distance from the top strap pin to the bottom strap pin. As a golden rule, the lugs should never overhang the flat top of your wrist.</p>
      <div class="editorial-table-wrap">
        <table>
          <thead><tr><th>Wrist Circumference</th><th>Ideal Dress Size</th><th>Ideal Sport / Chrono Size</th><th>Max Lug-to-Lug</th></tr></thead>
          <tbody>
            <tr><td>Under 6.25 in (16 cm)</td><td>32 – 36 mm</td><td>36 – 39 mm</td><td>45 mm</td></tr>
            <tr><td>6.25 – 7.0 in (16–18 cm)</td><td>37 – 40 mm</td><td>39 – 41 mm</td><td>48 mm</td></tr>
            <tr><td>Over 7.0 in (18+ cm)</td><td>39 – 42 mm</td><td>41 – 44 mm</td><td>52 mm</td></tr>
          </tbody>
        </table>
      </div>

      <h2>3. Evaluate Movement Craftsmanship &amp; Power Reserve</h2>
      <p>Modern collector standards favor automatic mechanical movements delivering at least 60 to 80 hours of power reserve—meaning you can remove your watch on Friday evening and put it back on Monday morning still ticking accurately. Look for hacking seconds, anti-magnetic shielding, and sapphire exhibition casebacks.</p>

      <h2>4. Check Budget Tiers, GST Invoicing &amp; Warranty</h2>
      <p>Always buy from authorized boutiques providing serialized provenance, proper <strong>18% GST tax invoices</strong>, insured pan-India courier delivery (free above ₹25,000 at MK Horology), and local service centers in Mumbai, New Delhi, and Bengaluru so you never have to ship your timepiece overseas for routine servicing.</p>

      <blockquote>“A great watch doesn’t shout the loudest across the room—it rewards the person who pauses to look closely.”</blockquote>
      <p>Ready to find your signature piece? Explore our complete <a href="/watches">MK Watch Collection</a> and filter by movement, category, and INR budget.</p>
    `,
  },
  {
    slug: 'automatic-vs-quartz-watches-complete-comparison',
    title: 'Automatic vs. Quartz Watches: Movement, Precision & Value Compared',
    excerpt:
      'What truly separates a self-winding mechanical calibre from a precision quartz movement? We break down accuracy, servicing costs in India, longevity, and collector value.',
    category: 'Watchmaking',
    tags: 'automatic vs quartz,watch movements India,mechanical watches,horology 101',
    author: 'Meera Nair',
    author_role: 'Technical Horology Editor, Bengaluru',
    read_time: '7 min read',
    image: '/images/watch-nocturne-skeleton.jpg',
    featured: 1,
    meta_title: 'Automatic vs. Quartz Watches: Complete Comparison India | MK Horology',
    meta_description:
      'Detailed comparison of automatic mechanical vs. quartz watches in India. Compare accuracy, sweeping seconds, battery life, ₹ servicing costs, and heirloom value.',
    meta_keywords: 'automatic vs quartz watch India, mechanical watch benefits, watch movement comparison, self winding watch INR',
    faq_json: JSON.stringify([
      {
        q: 'Which is more accurate: automatic or quartz?',
        a: 'Quartz watches are technically more accurate, typically drifting ±15 seconds per month, whereas regulated automatic mechanical watches drift roughly -2 to +6 seconds per day.',
      },
      {
        q: 'How much does automatic watch servicing cost in India?',
        a: 'A complete ultrasonic cleaning, lubrication, and gasket pressure service every 5 to 7 years at an authorized atelier typically ranges from ₹8,000 to ₹18,000 depending on complication.',
      },
    ]),
    content_html: `
      <p class="lead">Every watch enthusiast eventually faces the classic horological question: should you invest in the beating mechanical heart of an automatic movement, or the effortless precision of gold-plated quartz? Understanding how both engines work transforms how you experience time on your wrist.</p>

      <h2>How an Automatic Watch Works</h2>
      <p>An automatic (self-winding) movement contains zero batteries and zero microchips. Instead, a weighted semicircular rotor spins gently with the natural motion of your wrist, winding a coiled mainspring that stores potential energy. That energy releases steadily through microscopic brass gears regulated by a balance wheel oscillating 28,800 times per hour—creating the iconic smooth, sweeping seconds hand.</p>

      <h2>How a Quartz Watch Works</h2>
      <p>A quartz calibre uses a tiny battery to send an electrical current through a tuning-fork-shaped silicon dioxide crystal, forcing it to vibrate precisely 32,768 times per second. An integrated circuit counts those vibrations and steps the seconds hand forward once every second with astonishing accuracy.</p>

      <h2>Head-to-Head Comparison</h2>
      <div class="editorial-table-wrap">
        <table>
          <thead><tr><th>Attribute</th><th>Automatic Mechanical</th><th>High-Grade Quartz</th></tr></thead>
          <tbody>
            <tr><td>Power Source</td><td>Mainspring wound by wrist motion</td><td>Replaceable battery (3–4 years)</td></tr>
            <tr><td>Typical Accuracy</td><td>-2 to +6 seconds / day</td><td>±10 to 15 seconds / month</td></tr>
            <tr><td>Seconds Hand Motion</td><td>Fluid continuous sweep</td><td>Crisp 1-second tick</td></tr>
            <tr><td>Lifespan</td><td>Generational (50+ years with service)</td><td>Decades with routine cell swaps</td></tr>
            <tr><td>Indicative Service Cost (India)</td><td>₹8,000 – ₹18,000 every 5–7 yrs</td><td>₹1,200 – ₹2,500 battery &amp; seal check</td></tr>
            <tr><td>Collector Value</td><td>Higher craftsmanship &amp; heirloom prestige</td><td>Lower entry price &amp; slim comfort</td></tr>
          </tbody>
        </table>
      </div>

      <h2>When to Choose Each</h2>
      <p>Choose an <strong>automatic</strong> when you love mechanical artistry, visible gears, and emotional connection—highlights include the <a href="/watches/mk-nocturne-skeleton-tourbillon">MK Nocturne Skeleton</a> and <a href="/watches/mk-aurelia-chronograph-rose-gold">MK Aurelia Chronograph</a>. Choose <strong>quartz</strong> when you want grab-and-go reliability or ultra-refined festive elegance, exemplified by the <a href="/watches/mk-celeste-mother-of-pearl-women">MK Céleste Pavé 32</a>.</p>
    `,
  },
  {
    slug: 'luxury-watch-care-and-maintenance-tips',
    title: 'Essential Luxury Watch Care Tips for Indian Weather & Monsoons',
    excerpt:
      'Protect your investment against coastal humidity, monsoon rain, dust, and magnetic fields with expert maintenance routines from our Mumbai & Delhi master watchmakers.',
    category: 'Care & Service',
    tags: 'watch care India,monsoon watch tips,cleaning luxury watch,leather strap care',
    author: 'Vikramaditya Deshmukh',
    author_role: 'Master Service Watchmaker, New Delhi',
    read_time: '6 min read',
    image: '/images/watch-celeste-women.jpg',
    featured: 0,
    meta_title: 'Luxury Watch Care Tips for Indian Climate & Monsoons | MK Horology',
    meta_description:
      'Learn how to clean, store, wind, and protect your luxury watch during Indian summers, coastal humidity, and monsoons. Expert horologist maintenance checklist.',
    meta_keywords: 'luxury watch care India, monsoon watch care, how to clean automatic watch, store luxury watches humidity',
    faq_json: JSON.stringify([
      {
        q: 'Can I wear a leather-strap watch during the Mumbai or Kochi monsoon?',
        a: 'No. Even if the case is rated 100m water-resistant, rain and heavy humidity rapidly dry out and crack natural leather straps. Switch to stainless steel or titanium bracelets during monsoon months.',
      },
      {
        q: 'Should I use silica gel packs inside my watch box?',
        a: 'Yes! Keeping fresh food-grade silica gel sachets inside your watch box protects delicate dials and leather linings from coastal humidity across Mumbai, Chennai, and Kolkata.',
      },
    ]),
    content_html: `
      <p class="lead">A finely built mechanical watch is engineered to outlive trends—and often its original owner. Yet India’s tropical summers, coastal salt air, monsoon humidity, and everyday magnets quietly shorten a movement’s lifespan unless you adopt a few effortless habits.</p>

      <h2>1. Wipe Down After Humid Commutes</h2>
      <p>Natural skin oils, sunscreen, and city dust accumulate between bracelet links and along case edges. Keep a clean optical microfiber cloth beside your watch box and give the case a gentle 10-second polish at night. For stainless steel and titanium dive watches (with the crown tightly screwed down), lukewarm water and a soft brush restore factory brilliance in minutes.</p>

      <h2>2. Respect the Hidden Enemy: Magnetism</h2>
      <p>Laptop speakers, tablet smart covers, wireless charging pads, and magnetic handbag clasps can magnetize a steel hairspring, suddenly causing an accurate watch to gain several minutes per day. Leave at least 10 cm between your watch and strong magnets overnight.</p>

      <h2>3. Extend Leather &amp; Mesh Strap Longevity</h2>
      <ul>
        <li>Rotate watches so leather straps rest and dry for 24 hours between wears—especially during monsoon season.</li>
        <li>Avoid direct perfume, attar, or heavy moisture on alligator or calfskin linings.</li>
        <li>Tuck silica gel pouches inside your collector box to absorb ambient moisture in coastal cities.</li>
      </ul>

      <h2>4. Check Gaskets Before Goa or Andaman Trips</h2>
      <p>Rubber water-resistance gaskets gradually harden over 24 to 36 months. Always ensure the crown is fully threaded home before entering the sea, rinse thoroughly with fresh water afterward, and have pressure seals tested at our Mumbai, New Delhi, or Bengaluru service lounges.</p>

      <h2>5. Safe Date-Setting Golden Rule</h2>
      <p>Never manually quick-set the date window on a mechanical watch while the hands sit between <strong>9:00 PM and 3:00 AM</strong>. During that window, the internal date-changing gears are actively engaged—forcing the crown can shear tiny teeth. Simply move the hands down to 6:30 first, adjust the date, then set the exact time.</p>
    `,
  },
  {
    slug: 'chronograph-watches-history-and-how-to-use',
    title: 'The Complete Guide to Chronograph Watches: History & How to Use Every Subdial',
    excerpt:
      'Discover how 19th-century horse racing and motorsport forged the chronograph watch—and master reading tachymeter bezels, pushers, and elapsed-time subdials.',
    category: 'Heritage',
    tags: 'chronograph watch,how to use tachymeter,subdials explained,watch history',
    author: 'Rohan Kulkarni',
    author_role: 'Head of Horology, Mumbai',
    read_time: '7 min read',
    image: '/images/watch-aurelia-chrono.jpg',
    featured: 0,
    meta_title: 'Chronograph Watches Explained: History & How to Use Subdials | MK Horology',
    meta_description:
      'Master your chronograph watch. Learn the history of mechanical chronographs, what every pusher and subdial does, and how to measure speed in km/h with a tachymeter bezel.',
    meta_keywords: 'chronograph watch guide India, how to use tachymeter bezel, watch subdials explained, luxury chronograph history',
    faq_json: JSON.stringify([
      {
        q: 'What does a tachymeter bezel measure?',
        a: 'A tachymeter calculates average speed in kilometres per hour (km/h) based on how many seconds it takes to travel one measured kilometre.',
      },
      {
        q: 'Should I leave the chronograph seconds hand running continuously?',
        a: 'It is best to leave the chronograph stopped when not timing events, as keeping the complication engaged continuously accelerates wear on the clutch wheel and slightly lowers power reserve.',
      },
    ]),
    content_html: `
      <p class="lead">Derived from the Greek words <em>chronos</em> (time) and <em>graph</em> (writing), the chronograph transforms your wristwatch into an instrument of split-second measurement. From timing endurance drives along the Mumbai–Pune Expressway to brewing filter coffee to perfection, few complications blend visual symmetry and mechanical drama so effortlessly.</p>

      <h2>A Brief History: From Horse Tracks to Spaceflight</h2>
      <p>Nicolas Mathieu Rieussec built the first commercial chronograph in 1821 to record horse race timings using tiny ink droplets on a rotating enamel dial. Over the following century, watchmakers added independent reset pushers, column-wheel clutches, and outer tachymeter scales—cementing the chronograph as the indispensable companion of aviators, grand prix drivers, and explorers.</p>

      <h2>Understanding the Pushers &amp; Subdials</h2>
      <p>On a classic three-register layout like the <a href="/watches/mk-aurelia-chronograph-rose-gold">MK Aurelia Chronograph</a> or <a href="/watches/mk-imperial-fluted-obsidian">MK Imperial Fluted Noir</a>:</p>
      <ul>
        <li><strong>Top Pusher (2 o’clock):</strong> Starts and pauses the central chronograph seconds hand.</li>
        <li><strong>Bottom Pusher (4 o’clock):</strong> Resets all chronograph counters cleanly back to zero <em>(only press while paused!)</em>.</li>
        <li><strong>30-Minute Subdial:</strong> Counts elapsed minutes up to half an hour.</li>
        <li><strong>12-Hour Subdial:</strong> Tracks extended events such as road trips or long-haul flights.</li>
        <li><strong>Small Seconds Subdial:</strong> Ticks continuously to show the primary watch timekeeping engine is running.</li>
      </ul>

      <h2>How to Calculate Speed With a Tachymeter</h2>
      <p>Start the chronograph the instant a car passes a highway kilometre marker, and stop it at the next marker. Read the number printed on the outer bezel directly adjacent to the stopped seconds hand: if 30 seconds elapsed over one kilometre, the hand points to <strong>120</strong>—meaning an average speed of 120 km/h.</p>
    `,
  },
  {
    slug: 'best-dive-watches-water-resistance-explained',
    title: 'Dive Watches & Water Resistance Ratings Explained (30m to 300m)',
    excerpt:
      'Why does a 30m water-resistant watch only survive light rain? Decode atmospheric pressure testing, ISO standards, screw-down crowns, and real-world swimming ratings.',
    category: 'Watchmaking',
    tags: 'water resistance ratings,dive watches India,ATM explained,300m diver',
    author: 'Meera Nair',
    author_role: 'Technical Horology Editor, Bengaluru',
    read_time: '6 min read',
    image: '/images/watch-sovereign-diver.jpg',
    featured: 0,
    meta_title: 'Watch Water Resistance Ratings Explained (30m to 300m) | MK Horology',
    meta_description:
      'Confused by 30m, 50m, 100m, and 300m watch water resistance? Learn exact real-world swimming and scuba guidelines for Goa, Lakshadweep, and pool swims.',
    meta_keywords: 'watch water resistance explained, 5 ATM vs 10 ATM, 300m dive watch guide India, ISO 6425 diver',
    faq_json: JSON.stringify([
      {
        q: 'Can you swim with a 50m / 5 ATM luxury watch?',
        a: '50m watches withstand rain, hand washing, and brief accidental splashes, but dynamic pressure during swimming strokes can exceed static test ratings. Choose 100m (10 ATM) or higher for confident swimming.',
      },
      {
        q: 'Why does a dive bezel only rotate counterclockwise?',
        a: 'A unidirectional bezel ensures that if it gets bumped underwater, it can only reduce remaining dive time—alerting the diver to surface early rather than dangerously overstaying air supply.',
      },
    ]),
    content_html: `
      <p class="lead">One of the most misunderstood markings on any watch dial is water resistance. Many new collectors understandably assume “50 meters” means descending fifty meters beneath the sea. In reality, watch ratings measure <em>static</em> laboratory pressure—not the dynamic surge of a swimmer diving off a deck.</p>

      <h2>Real-World Water Resistance Chart</h2>
      <div class="editorial-table-wrap">
        <table>
          <thead><tr><th>Rating</th><th>Everyday Safe Use</th><th>Suitable For Swimming?</th><th>Scuba Diving?</th></tr></thead>
          <tbody>
            <tr><td>30 m / 3 ATM</td><td>Light rain &amp; accidental splashes</td><td>No</td><td>No</td></tr>
            <tr><td>50 m / 5 ATM</td><td>Washing hands &amp; damp weather</td><td>Not recommended</td><td>No</td></tr>
            <tr><td>100 m / 10 ATM</td><td>Pool swimming, snorkeling, monsoon rain</td><td>Yes (screw-down ideal)</td><td>No</td></tr>
            <tr><td>200–300 m / 20–30 ATM</td><td>Goa surf, Andaman/Lakshadweep scuba</td><td>Yes — effortlessly</td><td>Yes</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Anatomy of a True Luxury Diver</h2>
      <p>Consider what sets a genuine diver like the <a href="/watches/mk-sovereign-diver-300m-emerald">MK Sovereign Diver 300M</a> apart from a mere water-resistant fashion piece:</p>
      <ul>
        <li><strong>Screw-Down Crown:</strong> Compresses multiple O-ring seals directly against the case tube like a submarine hatch.</li>
        <li><strong>120-Click Ceramic Bezel:</strong> Scratch-proof, fade-proof, and rotatable only counterclockwise for underwater safety.</li>
        <li><strong>High-Contrast Lume:</strong> Broad applied indices filled with luminous compound for rapid legibility in dim depths.</li>
        <li><strong>Micro-Adjust Clasp:</strong> Expands effortlessly over a wetsuit—or loosens subtly during humid summer afternoons.</li>
      </ul>
    `,
  },
  {
    slug: 'top-watch-trends-2026-collectors-guide',
    title: 'Top Luxury Watch Trends in India for 2026: From Warm Gold to Dual-Time GMTs',
    excerpt:
      'Indian horology enters a refined new chapter in 2026. Explore the five design currents shaping modern collections—from balanced 40mm proportions to emerald and rose-gold icons.',
    category: 'Trends',
    tags: 'watch trends 2026 India,luxury watch style,collectors guide,modern horology',
    author: 'Vikramaditya Deshmukh',
    author_role: 'Master Service Watchmaker, New Delhi',
    read_time: '5 min read',
    image: '/images/watch-meridian-gmt.jpg',
    featured: 0,
    meta_title: 'Top Luxury Watch Trends in India for 2026 | MK Horology',
    meta_description:
      'Discover the biggest luxury watch trends across India in 2026: smaller classic diameters, emerald and obsidian dials, rose gold warmth, titanium, and flyer GMTs.',
    meta_keywords: 'luxury watch trends 2026 India, best watch styles 2026, emerald dial watches, titanium luxury watches India',
    faq_json: JSON.stringify([
      {
        q: 'Are smaller watches back in style in India in 2026?',
        a: 'Absolutely. Collectors across Mumbai, Delhi, and Bengaluru are gravitating strongly toward balanced 36 mm to 40 mm silhouettes that pair cleanly with both office tailoring and festive ethnic wear.',
      },
      {
        q: 'Which dial colors lead luxury collections this year?',
        a: 'Emerald sunburst green, royal maritime blue, matte obsidian black, and luminous mother-of-pearl lead demand—offering rich character without sacrificing versatility.',
      },
    ]),
    content_html: `
      <p class="lead">The era of oversized, shout-for-attention wristwear has gracefully given way to nuance, texture, and intelligent engineering. Across Mumbai, New Delhi, and Bengaluru collector clubs alike, five unmistakable trends define luxury watchmaking in 2026.</p>

      <h2>1. The Golden Sweet Spot: 38 mm – 41 mm</h2>
      <p>Proportional harmony reigns supreme. Rather than chasing 45 mm bulk, discerning Indian buyers are celebrating balanced 40 mm fluted icons like the <a href="/watches/mk-imperial-fluted-obsidian">MK Imperial Fluted Noir</a>, traveler-ready GMTs, and refined 32 mm women’s silhouettes.</p>

      <h2>2. Deep Botanical &amp; Maritime Dials</h2>
      <p>Emerald green sunbursts, navy maritime blues, and velvety obsidian dials have become modern classics—catching warm evening light at weddings and Diwali gatherings while looking sharp in boardrooms.</p>

      <h2>3. Brushed Titanium Takes Center Stage</h2>
      <p>Once reserved exclusively for aerospace and extreme tool watches, grade-5 and DLC-coated titanium now anchor contemporary luxury designs thanks to featherlight all-day comfort and hypoallergenic warmth in humid climates.</p>

      <h2>4. Functional Complications Over Clutter</h2>
      <p>True flyer GMT hands and open-worked skeletal bridges turn everyday time-checking into a quiet moment of wonder. Explore the <a href="/watches/mk-meridian-gmt-dual-time">MK Meridian GMT</a> and <a href="/watches/mk-nocturne-skeleton-tourbillon">MK Nocturne Skeleton</a> to experience modern mechanical utility firsthand.</p>

      <h2>5. Ethical Craftsmanship &amp; Transparent Pricing</h2>
      <p>Collectors rightly demand conflict-free lab-grown accent diamonds, responsibly tanned leather straps, plastic-free presentation vaults, transparent INR GST pricing, and multi-year local servicing—values woven into every timepiece carrying the MK crest.</p>
    `,
  },
];

const SEED_REVIEWS = [
  { sku: 'MK-AU-4101', author: 'Aarav Mehta', rating: 5, title: 'Extraordinary presence under evening light', comment: 'The rose-gold tachymeter bezel paired with the midnight dial looks remarkable at weddings and formal dinners. Keeps +2 seconds per day effortlessly.' },
  { sku: 'MK-AU-4101', author: 'Ishita Sharma', rating: 5, title: 'Gifted for our first anniversary', comment: 'Presentation vault felt museum-grade and insured delivery to Bandra, Mumbai arrived in 36 hours. My husband has not taken it off since.' },
  { sku: 'MK-AU-4101', author: 'Siddharth Rao', rating: 5, title: 'Crisp pusher feel & genuine craftsmanship', comment: 'The column-wheel chronograph clicks sharply with zero mushiness. Worth every rupee of ₹1,99,990.' },
  { sku: 'MK-SV-4202', author: 'Rohan Kulkarni', rating: 5, title: 'Emerald dial plays beautifully with sunlight', comment: 'Took it snorkeling in Goa with zero hesitation. Titanium weight makes it feel practically weightless.' },
  { sku: 'MK-SV-4202', author: 'Nandini Iyer', rating: 5, title: 'Best ceramic bezel action in this class', comment: 'Zero back-play on the 120-click bezel and the lume glows brightly well past midnight.' },
  { sku: 'MK-NC-4104', author: 'Dev Patel', rating: 5, title: 'Mechanical theatre on the wrist', comment: 'Every conversation in the Bengaluru office stops when people notice the suspended balance wheel inside the matte black titanium frame.' },
  { sku: 'MK-NC-4104', author: 'Karan Malhotra', rating: 5, title: '80-hour reserve truly delivers', comment: 'Took it off Friday night in Delhi and wore it again Monday morning without winding once.' },
  { sku: 'MK-MR-4005', author: 'Priya Nair', rating: 5, title: 'Essential companion for international flights', comment: 'Tracking IST alongside Dubai and London time zones is effortless with the jumping local hour hand. Jubilee bracelet catches light gorgeously.' },
  { sku: 'MK-MR-4005', author: 'Aditya Joshi', rating: 5, title: 'Warm bronze bezel elevates navy dial', comment: 'Wears flatter and sleeker than watches twice the price. Instant everyday favorite.' },
  { sku: 'MK-CL-3206', author: 'Ananya Deshmukh', rating: 5, title: 'Delicate, radiant and refined', comment: 'The mother-of-pearl dial shifts subtly between champagne and soft pink. Milanese clasp adjusts perfectly to petite wrists.' },
  { sku: 'MK-CL-3206', author: 'Kavya Kapoor', rating: 5, title: 'Effortless bridal & Diwali sparkle', comment: 'Petite diamond bezel catches candlelight softly without ever feeling overstated.' },
  { sku: 'MK-IM-4006', author: 'Vikramaditya Singh', rating: 5, title: 'The undisputed crown jewel of my box', comment: 'Fluted champagne-gold bezel paired against matte obsidian looks stunning with both a tuxedo and a black bandhgala.' },
  { sku: 'MK-IM-4006', author: 'Meera Reddy', rating: 5, title: 'Timeless heirloom execution', comment: 'Arrived insured in Hyderabad inside a weighty lacquer box with proper GST invoice. Truly unforgettable unboxing.' },
];

function seedDatabase({ get, run, saveDb }) {
  // Detect legacy USD database (prices < ₹10,000) and refresh cleanly to INR Indian data
  const legacyCheck = get('SELECT MIN(price) AS min_price FROM products');
  const needsInrMigration = legacyCheck && legacyCheck.min_price !== null && Number(legacyCheck.min_price) < 10000;

  if (needsInrMigration) {
    run('DELETE FROM cart_items', [], { persist: false });
    run('DELETE FROM wishlist_items', [], { persist: false });
    run('DELETE FROM order_items', [], { persist: false });
    run('DELETE FROM orders', [], { persist: false });
    run('DELETE FROM reviews', [], { persist: false });
    run('DELETE FROM products', [], { persist: false });
    run('DELETE FROM blogs', [], { persist: false });
    run("DELETE FROM sqlite_sequence WHERE name IN ('products','reviews','blogs','orders','order_items')", [], { persist: false });
    run('UPDATE users SET contact = ?, address = ?, updated_at = datetime("now") WHERE email = ?', [
      '+91 98200 19980',
      'Level 2, Jio World Plaza, Bandra Kurla Complex, Mumbai 400051, Maharashtra',
      'admin@gmail.com',
    ], { persist: false });
  }

  // 1. Seed default Admin account: admin@gmail.com / admin@123
  const existingAdmin = get('SELECT id FROM users WHERE email = ?', ['admin@gmail.com']);
  if (!existingAdmin) {
    const adminHash = bcrypt.hashSync('admin@123', 10);
    run(
      `INSERT INTO users (name, email, contact, address, password_hash, role)
       VALUES (?, ?, ?, ?, ?, 'admin')`,
      [
        'MK Administrator',
        'admin@gmail.com',
        '+91 98200 19980',
        'Level 2, Jio World Plaza, Bandra Kurla Complex, Mumbai 400051, Maharashtra',
        adminHash,
      ],
      { persist: false }
    );
  }

  // Seed one Indian demo collector account
  let demoUser = get('SELECT id FROM users WHERE email = ?', ['collector@mkhorology.in']);
  if (!demoUser) {
    const legacyDemo = get('SELECT id FROM users WHERE email = ?', ['collector@mkhorology.com']);
    if (legacyDemo) {
      run(
        `UPDATE users SET email = 'collector@mkhorology.in', contact = '+91 98201 44520', address = '18 Marine Drive, Nariman Point, Mumbai 400021, Maharashtra' WHERE id = ?`,
        [legacyDemo.id],
        { persist: false }
      );
      demoUser = legacyDemo;
    } else {
      const userHash = bcrypt.hashSync('demo@123', 10);
      const inserted = run(
        `INSERT INTO users (name, email, contact, address, password_hash, role)
         VALUES (?, ?, ?, ?, ?, 'user')`,
        [
          'Aarav Mehta',
          'collector@mkhorology.in',
          '+91 98201 44520',
          '18 Marine Drive, Nariman Point, Mumbai 400021, Maharashtra',
          userHash,
        ],
        { persist: false }
      );
      demoUser = { id: inserted.lastInsertRowid };
    }
  }

  // 2. Seed Products
  const productCountRow = get('SELECT COUNT(*) AS cnt FROM products');
  if (!productCountRow || Number(productCountRow.cnt) === 0) {
    for (const p of SEED_PRODUCTS) {
      run(
        `INSERT INTO products (
          sku, slug, name, subtitle, category, collection, movement,
          price, compare_price, stock, badge, featured, rating, review_count,
          image, gallery_json, description, highlights_json,
          case_diameter, case_material, strap_material, water_resistance,
          crystal, power_reserve, warranty, meta_title, meta_description, meta_keywords
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.sku, p.slug, p.name, p.subtitle, p.category, p.collection, p.movement,
          p.price, p.compare_price, p.stock, p.badge, p.featured, p.rating, p.review_count,
          p.image, p.gallery_json, p.description, p.highlights_json,
          p.case_diameter, p.case_material, p.strap_material, p.water_resistance,
          p.crystal, p.power_reserve, p.warranty, p.meta_title, p.meta_description, p.meta_keywords,
        ],
        { persist: false }
      );
    }

    for (const r of SEED_REVIEWS) {
      const prod = get('SELECT id FROM products WHERE sku = ?', [r.sku]);
      if (prod) {
        run(
          `INSERT INTO reviews (product_id, author_name, rating, title, comment, verified_purchase)
           VALUES (?, ?, ?, ?, ?, 1)`,
          [prod.id, r.author, r.rating, r.title, r.comment],
          { persist: false }
        );
      }
    }
  }

  // 3. Seed 6 Indian SEO-Optimized Blogs
  const blogCountRow = get('SELECT COUNT(*) AS cnt FROM blogs');
  if (!blogCountRow || Number(blogCountRow.cnt) === 0) {
    const baseDates = [
      '2026-12-18 09:00:00',
      '2026-12-12 11:30:00',
      '2026-12-05 14:15:00',
      '2026-11-26 10:00:00',
      '2026-11-18 08:45:00',
      '2026-11-09 16:20:00',
    ];
    SEED_BLOGS.forEach((b, idx) => {
      run(
        `INSERT INTO blogs (
          slug, title, excerpt, content_html, category, tags,
          author, author_role, read_time, image, featured, faq_json,
          meta_title, meta_description, meta_keywords, published_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          b.slug, b.title, b.excerpt, b.content_html, b.category, b.tags,
          b.author, b.author_role, b.read_time, b.image, b.featured, b.faq_json,
          b.meta_title, b.meta_description, b.meta_keywords,
          baseDates[idx] || '2026-12-01 10:00:00',
          baseDates[idx] || '2026-12-01 10:00:00',
        ],
        { persist: false }
      );
    });
  }

  // 4. Seed sample Indian historical orders (INR + 18% GST)
  const orderCountRow = get('SELECT COUNT(*) AS cnt FROM orders');
  if (!orderCountRow || Number(orderCountRow.cnt) === 0) {
    const aurelia = get('SELECT * FROM products WHERE sku = ?', ['MK-AU-4101']);
    const sovereign = get('SELECT * FROM products WHERE sku = ?', ['MK-SV-4202']);
    const celeste = get('SELECT * FROM products WHERE sku = ?', ['MK-CL-3206']);
    const imperial = get('SELECT * FROM products WHERE sku = ?', ['MK-IM-4006']);
    if (aurelia && sovereign && celeste && imperial && demoUser) {
      const orders = [
        {
          no: 'MK-2026-1001',
          uid: demoUser.id,
          name: 'Aarav Mehta',
          email: 'collector@mkhorology.in',
          contact: '+91 98201 44520',
          address: '18 Marine Drive, Nariman Point, Mumbai 400021, Maharashtra',
          ship: 'express',
          pay: 'card',
          status: 'Delivered',
          coupon: 'MK10',
          disc: Math.round(aurelia.price * 0.10),
          shipFee: 1499,
          item: aurelia,
          notes: 'Gift wrap in obsidian lacquer vault with GST invoice.',
          date: '2026-11-28 14:22:00',
        },
        {
          no: 'MK-2026-1002',
          uid: demoUser.id,
          name: 'Aarav Mehta',
          email: 'collector@mkhorology.in',
          contact: '+91 98201 44520',
          address: '18 Marine Drive, Nariman Point, Mumbai 400021, Maharashtra',
          ship: 'standard',
          pay: 'upi',
          status: 'Shipped',
          coupon: '',
          disc: 0,
          shipFee: 0,
          item: sovereign,
          notes: 'Call before delivery.',
          date: '2026-12-14 09:40:00',
        },
        {
          no: 'MK-2026-1003',
          uid: null,
          name: 'Ananya Deshmukh',
          email: 'ananya.deshmukh@example.in',
          contact: '+91 98500 72341',
          address: 'Lane 6, Koregaon Park, Pune 411001, Maharashtra',
          ship: 'express',
          pay: 'upi',
          status: 'Processing',
          coupon: 'WELCOME5000',
          disc: 5000,
          shipFee: 1499,
          item: celeste,
          notes: 'Include complimentary Diwali gift card.',
          date: '2026-12-19 16:05:00',
        },
        {
          no: 'MK-2026-1004',
          uid: null,
          name: 'Siddharth Kapoor',
          email: 'siddharth.kapoor@example.in',
          contact: '+91 98111 66409',
          address: 'B-24 Defence Colony, New Delhi 110024',
          ship: 'express',
          pay: 'card',
          status: 'Confirmed',
          coupon: 'LUXURY15',
          disc: Math.round(imperial.price * 0.15),
          shipFee: 1499,
          item: imperial,
          notes: 'Signature & Aadhaar OTP verification on delivery.',
          date: '2026-12-22 11:15:00',
        },
      ];

      for (const o of orders) {
        const subtotal = o.item.price;
        const taxable = Math.max(0, subtotal - o.disc);
        const tax = Math.round(taxable * 0.18 * 100) / 100;
        const total = Math.round((taxable + o.shipFee + tax) * 100) / 100;
        const ins = run(
          `INSERT INTO orders (
            order_number, user_id, customer_name, customer_email, customer_contact,
            shipping_address, shipping_method, payment_method, payment_status, status,
            coupon_code, subtotal, discount, shipping_fee, tax, total, notes, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Paid', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            o.no, o.uid, o.name, o.email, o.contact, o.address, o.ship, o.pay, o.status,
            o.coupon, subtotal, o.disc, o.shipFee, tax, total, o.notes, o.date,
          ],
          { persist: false }
        );
        run(
          `INSERT INTO order_items (order_id, product_id, product_name, product_slug, product_image, product_sku, unit_price, quantity, line_total)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`,
          [ins.lastInsertRowid, o.item.id, o.item.name, o.item.slug, o.item.image, o.item.sku, o.item.price, o.item.price],
          { persist: false }
        );
      }
    }
  }

  saveDb();
}

module.exports = { seedDatabase, SEED_PRODUCTS, SEED_BLOGS };
