(() => {
  "use strict";

  // ─── Bootstrap ────────────────────────────────────────────────────────────
  const config      = window.SINOMART_CONFIG || {};
  const DEPARTMENTS = window.SINOMART_DEPARTMENTS || [];
  const main        = document.getElementById("main");
  const productsUrl = new URL("products.json", document.baseURI);
  const coupons     = config.coupons || {};

  const FALLBACK_IMAGE  = "images/fallback-product.svg";
  const HERO_INTERVAL_MS = 6000;

  // Sync the storefront Account entry with the PHP authentication session.
  fetch("auth/session.php", { credentials: "same-origin", cache: "no-store" })
    .then((response) => response.ok ? response.json() : null)
    .then((session) => {
      if (!session || !session.authenticated) return;
      const link = document.getElementById("account-link");
      const label = document.getElementById("account-label");
      if (link) link.href = "auth/logout.php";
      if (link) link.setAttribute("aria-label", "Sign out of your SinoMart account");
      if (label) label.textContent = "Sign Out";
    })
    .catch(() => {});

  let products       = [];
  let cart           = readStorage("sinomart-cart",     []);
  let wishlist       = readStorage("sinomart-wishlist", []);
  let activeCoupon   = "";
  let shopState      = {};
  let heroSlideIndex = 0;
  let heroTimer      = null;
  const brandStore = window.SINOMART_BRANDS || null;

  // ─── Hero slides ──────────────────────────────────────────────────────────
  const HERO_SLIDES = [
    {
      eyebrow:  "Good finds, made simple",
      title:    "A little better,<br>every day.",
      copy:     "Thoughtful everyday essentials and delightful discoveries, picked just for you.",
      ctaLabel: "Find your next favorite",
      ctaHref:  "#/shop",
      image:    "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=1200&q=80",
      alt:      "Sunlit minimalist living room styled with natural textiles and home essentials",
      badge:    "Curated<br>everyday"
    },
    {
      eyebrow:  "Desk & Audio",
      title:    "Quiet focus,<br>warm sound.",
      copy:     "Wireless headphones, sculpted lighting, and calm tech companions for work and rest.",
      ctaLabel: "Shop Electronics",
      ctaHref:  "#/department/electronics",
      image:    "https://images.unsplash.com/photo-1505330622279-bf7d7fc918f4?auto=format&fit=crop&w=1200&q=80",
      alt:      "Minimalist desk workspace with warm study lamp, laptop, and notebooks",
      badge:    "Up to<br>20% off"
    },
    {
      eyebrow:  "Level Up",
      title:    "Game on,<br>every session.",
      copy:     "Consoles, headsets, controllers, and peripherals for every type of gamer.",
      ctaLabel: "Shop Gaming",
      ctaHref:  "#/department/gaming",
      image:    "https://images.unsplash.com/photo-1593640408182-31c228b851e3?auto=format&fit=crop&w=1200&q=80",
      alt:      "RGB-lit gaming desk setup with monitor, keyboard, and controller",
      badge:    "New<br>releases"
    }
  ];

  // ─── Storage helpers ──────────────────────────────────────────────────────
  function readStorage(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return Array.isArray(v) ? v : fallback;
    } catch (e) {
      console.warn(`Could not read ${key} from localStorage.`, e);
      return fallback;
    }
  }

  function saveStorage() {
    try {
      localStorage.setItem("sinomart-cart",     JSON.stringify(cart));
      localStorage.setItem("sinomart-wishlist", JSON.stringify(wishlist));
    } catch (e) {
      console.error("Could not persist cart/wishlist.", e);
      showNotice("Your browser could not save these changes.");
    }
    updateHeaderCounts();
  }

  // ─── Utilities ────────────────────────────────────────────────────────────
  function escapeHtml(v) {
    return String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  }

  function money(v) {
    return new Intl.NumberFormat(config.locale || "en-US", {
      style: "currency", currency: config.currency || "USD"
    }).format(Number(v) || 0);
  }

  function getPrice(p) {
    return Number((p.price * (1 - (p.discount || 0) / 100)).toFixed(2));
  }

  function productById(id) { return products.find(p => p.id === id); }

  function deptBySlug(slug) { return DEPARTMENTS.find(d => d.slug === slug); }

  function getImages(p) {
    if (!p) return [FALLBACK_IMAGE];
    const list = [p.image, ...(Array.isArray(p.gallery) ? p.gallery : [])].filter(Boolean);
    if (list.length) return list;
    if (Array.isArray(p.images) && p.images.length) return p.images;
    return [FALLBACK_IMAGE];
  }

  function getAlts(p) {
    if (!p) return ["SinoMart product"];
    return [p.imageAlt || p.name, ...(Array.isArray(p.galleryAlts) ? p.galleryAlts : [])];
  }

  function isNew(p) { return Boolean(p && (p.isNew || (p.createdAt && p.createdAt >= "2024-10-01"))); }

  function resized(url, w) {
    if (!url || !url.includes("images.unsplash.com/")) return url || FALLBACK_IMAGE;
    try {
      const u = new URL(url);
      u.searchParams.set("auto","format"); u.searchParams.set("fit","crop");
      u.searchParams.set("q","80"); u.searchParams.set("w", String(w));
      return u.toString();
    } catch { return url; }
  }

  function srcset(url, widths) {
    if (!url || !url.includes("images.unsplash.com/") || !widths?.length) return "";
    return widths.map(w => `${resized(url, w)} ${w}w`).join(", ");
  }

  function img(url, alt, opts = {}) {
    const ws  = opts.widths || [320, 480, 720];
    const dw  = opts.defaultWidth || ws[ws.length - 1];
    const src = resized(url || FALLBACK_IMAGE, dw);
    const ss  = srcset(url, ws);
    const sz  = opts.sizes || "(max-width: 640px) 50vw, 280px";
    const ld  = opts.eager ? `loading="eager" fetchpriority="high"` : `loading="lazy"`;
    const id  = opts.id    ? ` id="${escapeHtml(opts.id)}"` : "";
    const cls = opts.cls   ? ` class="${escapeHtml(opts.cls)}"` : "";
    const sss = ss ? ` srcset="${escapeHtml(ss)}" sizes="${escapeHtml(sz)}"` : "";
    return `<img${id}${cls} src="${escapeHtml(src)}"${sss} alt="${escapeHtml(alt || "")}" ${ld} decoding="async" data-fallback="${FALLBACK_IMAGE}">`;
  }

  // Image load / error handling
  function markLoaded(el) {
    if (!el) return;
    el.classList.add("is-loaded");
    el.closest(".media-skeleton")?.classList.add("is-loaded");
  }

  document.addEventListener("load", e => { if (e.target instanceof HTMLImageElement) markLoaded(e.target); }, true);
  document.addEventListener("error", e => {
    const im = e.target;
    if (!(im instanceof HTMLImageElement)) return;
    if (im.dataset.fallbackApplied) { markLoaded(im); return; }
    im.dataset.fallbackApplied = "1";
    im.removeAttribute("srcset"); im.removeAttribute("sizes");
    im.src = im.dataset.fallback || FALLBACK_IMAGE;
    markLoaded(im);
  }, true);

  // ─── Header ───────────────────────────────────────────────────────────────
  function updateHeaderCounts() {
    document.getElementById("cart-count").textContent =
      cart.reduce((s, i) => s + i.quantity, 0);
    document.getElementById("wishlist-count").textContent = wishlist.length;
  }

  function showNotice(msg) {
    let n = document.getElementById("site-notice");
    if (!n) {
      n = document.createElement("div");
      n.id = "site-notice"; n.className = "site-notice";
      n.setAttribute("role","status");
      document.body.appendChild(n);
    }
    n.textContent = msg;
    n.classList.add("visible");
    clearTimeout(showNotice._t);
    showNotice._t = setTimeout(() => n.classList.remove("visible"), 3500);
  }

  // ─── Routing ──────────────────────────────────────────────────────────────
  function routeInfo() {
    const raw = location.hash.slice(1) || "/";
    const qi  = raw.indexOf("?");
    return {
      path:  (qi < 0 ? raw : raw.slice(0, qi)) || "/",
      query: new URLSearchParams(qi < 0 ? "" : raw.slice(qi + 1))
    };
  }

  function go(path) { location.hash = path; }

  // ─── Shared components ────────────────────────────────────────────────────
  function stars(r) {
    return `<span aria-label="${escapeHtml(r)} out of 5 stars">★ ${Number(r).toFixed(1)}</span>`;
  }

  function brandLogoMarkup(brand, options = {}) {
    const name = brand?.name || "Brand";
    const letter = name.trim().charAt(0).toUpperCase() || "B";
    const size = options.size || "medium";
    const logo = brand?.logo || "";
    const fallback = `<span class="brand-letter-fallback" aria-hidden="true">${escapeHtml(letter)}</span>`;
    if (!logo) return `<span class="brand-logo-wrap brand-logo-${size}">${fallback}</span>`;
    return `<span class="brand-logo-wrap brand-logo-${size}">
      <img src="${escapeHtml(logo)}" alt="${escapeHtml(name)} logo" loading="lazy" decoding="async"
        onerror="this.hidden=true; this.nextElementSibling.hidden=false;">
      ${fallback}
    </span>`;
  }

  function countBrandProducts(brandName) {
    if (!brandName) return 0;
    const normalized = brandName.toLowerCase();
    return products.filter((product) => String(product.brand || "").toLowerCase() === normalized).length;
  }

  function brandCardMarkup(brand) {
    const count = countBrandProducts(brand.name);
    const section = (brand.sections || ["electronics"])[0];
    return `<a class="brand-card" href="#/${encodeURIComponent(section)}/brand/${encodeURIComponent(brand.id)}">
      ${brandLogoMarkup(brand)}
      <span class="brand-card-copy"><strong>${escapeHtml(brand.name)}</strong><small>${count} ${count === 1 ? "product" : "products"}</small></span>
    </a>`;
  }

  function brandStripMarkup(section, targetId = `brand-strip-${section}`, limit = 8) {
    return `<section class="brand-strip-section" aria-label="Shop by Brand">
      <div class="section-heading">
        <div><span class="eyebrow">Popular brands</span><h2>Shop by Brand</h2></div>
        <a class="text-link" href="#/${encodeURIComponent(section)}/brands">View all brands <span aria-hidden="true">→</span></a>
      </div>
      <div class="brand-strip" id="${escapeHtml(targetId)}">
        ${Array.from({ length: limit }, () => `<div class="brand-card brand-card-skeleton" aria-hidden="true"></div>`).join("")}
      </div>
    </section>`;
  }

  async function hydrateBrandStrip(section, targetId, limit = 8) {
    if (!brandStore) return;
    const target = document.getElementById(targetId);
    if (!target) return;
    try {
      const brands = await brandStore.loadSection(section);
      const sorted = [...brands].sort((a, b) =>
        countBrandProducts(b.name) - countBrandProducts(a.name) ||
        (b.popularity || 0) - (a.popularity || 0) ||
        a.name.localeCompare(b.name)
      );
      target.innerHTML = sorted.slice(0, limit).map(brandCardMarkup).join("");
      target.querySelectorAll("img").forEach((image) => {
        if (image.complete && image.naturalWidth > 0) markLoaded(image);
      });
    } catch (error) {
      console.error(`Could not load ${section} brands.`, error);
      target.innerHTML = `<div class="empty-state compact"><p>Brands are temporarily unavailable.</p></div>`;
    }
  }

  function card(product) {
    const liked = wishlist.includes(product.id);
    const price = getPrice(product);
    const imgs  = getImages(product);
    const alts  = getAlts(product);
    const has2  = imgs.length > 1;
    const stock = product.stockStatus === "low-stock" ? `<span class="stock-badge">Almost gone</span>` : "";
    const sale  = product.discount ? `<span class="sale-badge">−${escapeHtml(product.discount)}%</span>` : "";
    const nw    = isNew(product) ? `<span class="new-badge">New</span>` : "";
    const bdgs  = (sale || nw) ? `<div class="card-badges">${sale}${nw}</div>` : "";
    return `<article class="product-card${has2 ? " has-hover-img" : ""}">
      <a class="product-image-wrap media-skeleton" href="#/product/${encodeURIComponent(product.id)}" aria-label="View ${escapeHtml(product.name)}">
        ${img(imgs[0], alts[0], { widths:[320,480,640], defaultWidth:480, sizes:"(max-width:640px) 46vw,(max-width:900px) 30vw,275px", cls:"product-img-primary" })}
        ${has2 ? img(imgs[1], alts[1] || product.name + " alternate view", { widths:[320,480,640], defaultWidth:480, sizes:"(max-width:640px) 46vw,(max-width:900px) 30vw,275px", cls:"product-img-hover" }) : ""}
        ${bdgs}${stock}
      </a>
      <button class="heart-button" data-action="wishlist" data-id="${escapeHtml(product.id)}" aria-label="${liked ? "Remove from" : "Add to"} wishlist" aria-pressed="${liked}">${liked ? "♥" : "♡"}</button>
      <div class="product-info">
        <p class="product-category">${escapeHtml(product.category)}</p>
        <a class="product-title" href="#/product/${encodeURIComponent(product.id)}">${escapeHtml(product.name)}</a>
        <div class="rating">${stars(product.rating)} <span>(${escapeHtml(product.reviewCount)})</span></div>
        <div class="price-row"><span class="price">${money(price)}</span>${product.discount ? `<span class="old-price">${money(product.price)}</span>` : ""}</div>
        <button class="card-add" data-action="add-cart" data-id="${escapeHtml(product.id)}" ${product.stockStatus === "out-of-stock" ? "disabled" : ""}>${product.stockStatus === "out-of-stock" ? "Out of stock" : "Add to cart"}</button>
      </div>
    </article>`;
  }

  function productGrid(list, cols) {
    const cls = cols === 3 ? "product-grid product-grid--3" : "product-grid";
    return list.length
      ? `<div class="${cls}">${list.map(card).join("")}</div>`
      : `<div class="empty-state"><h2>Nothing here yet</h2><p>Try different filters or <a class="text-link" href="#/shop">browse all products</a>.</p></div>`;
  }

  function sectionHeading(title, sub, link = "#/shop", linkTxt = "Shop all") {
    return `<div class="section-heading"><div><h2>${title}</h2><p>${sub}</p></div><a class="text-link" href="${link}">${linkTxt} →</a></div>`;
  }

  // ─── Hero slider ──────────────────────────────────────────────────────────
  function renderHeroSlider() {
    return `<section class="hero-slider" id="hero-slider" aria-roledescription="carousel" aria-label="Featured collections">
      <div class="hero-slides">
        ${HERO_SLIDES.map((s, i) => `
          <div class="hero-slide${i === heroSlideIndex ? " is-active" : ""}" data-slide-index="${i}" aria-hidden="${i !== heroSlideIndex}">
            <div class="hero-copy">
              <span class="eyebrow">${escapeHtml(s.eyebrow)}</span>
              <h1>${s.title}</h1>
              <p>${escapeHtml(s.copy)}</p>
              <a class="button button-primary" href="${s.ctaHref}">${escapeHtml(s.ctaLabel)} →</a>
            </div>
            <div class="hero-art">
              <div class="hero-media media-skeleton">
                ${img(s.image, s.alt, { widths:[480,800,1200], defaultWidth:1000, sizes:"(max-width:640px) 92vw, 48vw", eager: i === 0 })}
              </div>
              <span class="hero-badge">${s.badge}</span>
            </div>
          </div>`).join("")}
      </div>
      <div class="hero-controls">
        <button class="hero-arrow" data-action="hero-prev" aria-label="Previous slide">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M9 2L4 7l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <div class="hero-dots" role="tablist">
          ${HERO_SLIDES.map((s, i) => `<button type="button" class="hero-dot${i===heroSlideIndex?" is-active":""}" data-action="hero-dot" data-slide="${i}" role="tab" aria-selected="${i===heroSlideIndex}" aria-label="Slide ${i+1}: ${escapeHtml(s.eyebrow)}"></button>`).join("")}
        </div>
        <button class="hero-arrow" data-action="hero-next" aria-label="Next slide">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M5 2l5 5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>
    </section>`;
  }

  function setSlide(next) {
    const slider = document.getElementById("hero-slider");
    if (!slider) return;
    heroSlideIndex = ((next % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length;
    slider.querySelectorAll(".hero-slide").forEach((el, i) => {
      const a = i === heroSlideIndex;
      el.classList.toggle("is-active", a);
      el.setAttribute("aria-hidden", String(!a));
    });
    slider.querySelectorAll(".hero-dot").forEach((d, i) => {
      const a = i === heroSlideIndex;
      d.classList.toggle("is-active", a);
      d.setAttribute("aria-selected", String(a));
    });
  }

  function stopHero() { if (heroTimer) { clearInterval(heroTimer); heroTimer = null; } }

  function startHero() {
    stopHero();
    const slider = document.getElementById("hero-slider");
    if (!slider || window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    heroTimer = setInterval(() => setSlide(heroSlideIndex + 1), HERO_INTERVAL_MS);
    slider.addEventListener("mouseenter", stopHero);
    slider.addEventListener("mouseleave", () => { if (!heroTimer && document.getElementById("hero-slider")) heroTimer = setInterval(() => setSlide(heroSlideIndex + 1), HERO_INTERVAL_MS); });
    slider.addEventListener("focusin", stopHero);
  }

  // ─── Department page ───────────────────────────────────────────────────────
  function departmentPage(slug, subcatFilter) {
    const dept = deptBySlug(slug);
    if (!dept) return notFound();

    // Products for this department
    const deptProducts = products.filter(p => {
      const deptMatch = (p.department || "").toLowerCase() === dept.name.toLowerCase() ||
                        (p.department || "").toLowerCase().replace(/[^a-z0-9]/g,"-") === slug ||
                        (p.category || "").toLowerCase() === dept.name.toLowerCase();
      if (slug === "deals") return (p.discount || 0) >= 10;
      return deptMatch;
    });

    const subcats = dept.subcategories || [];
    const filtered = subcatFilter
      ? deptProducts.filter(p => (p.category || "").toLowerCase() === subcatFilter.toLowerCase())
      : deptProducts;

    const featured  = [...filtered].sort((a,b) => b.popularity - a.popularity).slice(0,4);
    const newest    = [...filtered].sort((a,b) => b.createdAt.localeCompare(a.createdAt)).slice(0,4);
    const deals     = [...filtered].filter(p => p.discount > 0).sort((a,b) => b.discount - a.discount).slice(0,4);
    const bestSell  = [...filtered].filter(p => p.reviewCount > 50).sort((a,b) => b.reviewCount - a.reviewCount).slice(0,4);

    // Breadcrumb
    const crumb = subcatFilter
      ? `<a href="#/">Home</a> / <a href="#/department/${dept.slug}">${escapeHtml(dept.name)}</a> / <span>${escapeHtml(subcatFilter)}</span>`
      : `<a href="#/">Home</a> / <span>${escapeHtml(dept.name)}</span>`;

    // Subcategory filter bar
    const subcatBar = subcats.length ? `
      <div class="subcat-bar">
        <a class="subcat-chip${!subcatFilter?" is-active":""}" href="#/department/${dept.slug}">All</a>
        ${subcats.map(s => `<a class="subcat-chip${subcatFilter===s.name?" is-active":""}" href="#/department/${dept.slug}/${encodeURIComponent(s.name)}">${escapeHtml(s.name)}</a>`).join("")}
      </div>` : "";

    // Lazy-loaded Shop by Brand strip
    const brandSection = ({
      gaming: "gaming",
      "home-kitchen": "home-kitchen",
      electronics: "electronics",
      fashion: "fashion",
      "beauty-health": "beauty",
      "sports-outdoors": "home",
      "toys-kids": "kids",
      deals: "deals"
    })[slug] || "home";
    const brandStrip = brandStripMarkup(brandSection, `department-brand-${slug}`, 8);

    // Subcategory grid (only on main department page, not subcat filtered)
    const subcatGrid = !subcatFilter && subcats.length ? `
      <section class="section container">
        ${sectionHeading("Browse by subcategory", "", "#/department/" + dept.slug, "")}
        <div class="subcat-grid">
          ${subcats.map(s => `
            <a class="subcat-card" href="#/department/${dept.slug}/${encodeURIComponent(s.name)}">
              <div class="subcat-card-media media-skeleton">
                ${img(s.image, s.alt, { widths:[240,400,600], defaultWidth:400, sizes:"(max-width:640px) 44vw,(max-width:900px) 28vw,160px" })}
              </div>
              <span>${escapeHtml(s.name)}</span>
            </a>`).join("")}
        </div>
      </section>` : "";

    // Promo banner
    const promo = dept.promoBanner ? `
      <div class="dept-promo" style="background:${escapeHtml(dept.accentColor)}">
        <span>${escapeHtml(dept.promoBanner.text)}</span>
        <a class="button button-outline-light" href="${escapeHtml(dept.promoBanner.ctaHref)}">${escapeHtml(dept.promoBanner.ctaLabel)} →</a>
      </div>` : "";

    // Filter sidebar
    const brands = [...new Set(deptProducts.map(p => p.brand).filter(Boolean))];
    const filterSidebar = `
      <aside class="filter-panel dept-filter-panel" aria-label="Product filters">
        <h2>Filter</h2>
        <div class="filter-group">
          <h3>Subcategory</h3>
          <label><input type="radio" name="dept-subcat" value="" ${!subcatFilter?"checked":""}> All</label>
          ${subcats.map(s => `<label><input type="radio" name="dept-subcat" value="${escapeHtml(s.name)}" ${subcatFilter===s.name?"checked":""}> ${escapeHtml(s.name)}</label>`).join("")}
        </div>
        <div class="filter-group">
          <h3>Price</h3>
          <div class="price-inputs">
            <label class="sr-only" for="dept-min">Min</label><input id="dept-min" type="number" placeholder="Min" min="0">
            <label class="sr-only" for="dept-max">Max</label><input id="dept-max" type="number" placeholder="Max" min="0">
          </div>
        </div>
        <div class="filter-group">
          <h3>Rating</h3>
          <label for="dept-rating" class="sr-only">Min rating</label>
          <select id="dept-rating">
            <option value="">Any</option>
            <option value="4">4★ &amp; up</option>
            <option value="4.5">4.5★ &amp; up</option>
          </select>
        </div>
        <div class="filter-group brand-filter-group" data-brand-section="${escapeHtml(brandSection)}">
          <h3>Brand <span class="brand-selected-count" id="dept-brand-selected-count">0 selected</span></h3>
          <label class="sr-only" for="dept-brand-search">Search brands</label>
          <input class="brand-filter-search" id="dept-brand-search" type="search" placeholder="Search brands" autocomplete="off">
          <div class="brand-filter-options" id="dept-brand-options">
            ${brands.slice(0,8).map(b => `<label><input type="checkbox" class="dept-brand-check" value="${escapeHtml(b)}"> ${escapeHtml(b)}</label>`).join("")}
          </div>
          <button class="brand-filter-more" type="button" data-action="brand-filter-more" data-prefix="dept">Show more</button>
          <button class="button button-primary button-full brand-filter-apply" type="button" data-action="brand-filter-apply" data-prefix="dept">Apply brand filters</button>
          <button class="brand-clear" type="button" data-action="brand-filter-clear" data-prefix="dept">Clear brands</button>
        </div>
        <div class="filter-group">
          <h3>Availability</h3>
          <label><input id="dept-available" type="checkbox"> In stock only</label>
        </div>
      </aside>`;

    // Main shelf — the full department browsable grid
    const pageSize  = 9;
    const shelfList = filtered.sort((a,b) => b.popularity - a.popularity).slice(0, pageSize * 3); // show up to 27 inline

    return `
      <!-- Department Hero Banner -->
      <div class="dept-hero" style="--dept-accent:${escapeHtml(dept.accentColor)}">
        <div class="dept-hero-media media-skeleton">
          ${img(dept.heroImage, dept.heroAlt, { widths:[640,1000,1400], defaultWidth:1200, sizes:"100vw", eager:true })}
        </div>
        <div class="dept-hero-overlay">
          <div class="container dept-hero-content">
            <div class="breadcrumbs breadcrumbs-light">${crumb}</div>
            <div class="dept-hero-icon" aria-hidden="true">${escapeHtml(dept.icon)}</div>
            <h1>${escapeHtml(dept.tagline)}</h1>
            <p>${escapeHtml(dept.description)}</p>
            <a class="button button-white" href="#/department/${dept.slug}">${escapeHtml(dept.name)} — Shop all →</a>
          </div>
        </div>
      </div>

      ${subcatBar}
      ${promo}
      ${subcatGrid}

      <!-- Featured / Best Sellers -->
      ${featured.length ? `<section class="section container">${sectionHeading("Featured in " + dept.name, "Top picks for you.", "#/department/"+dept.slug, "See all")}${productGrid(featured)}</section>` : ""}

      ${bestSell.length ? `<section class="section section-muted"><div class="container">${sectionHeading("Best sellers", "What everyone's buying.", "#/department/"+dept.slug, "View all")}${productGrid(bestSell)}</div></section>` : ""}

      <!-- Full department browsable shelf with filter sidebar -->
      <div class="container page-shell">
        <div class="breadcrumbs">${crumb}</div>
        <h2 class="page-title">${subcatFilter ? escapeHtml(subcatFilter) : `All in ${escapeHtml(dept.name)}`}</h2>
        <p class="page-intro">${escapeHtml(dept.description)}</p>
        ${brandStrip}
        <div class="shop-layout">
          ${filterSidebar}
          <div class="shop-results" id="dept-results">
            <div class="shop-toolbar">
              <p id="dept-count">${filtered.length} ${filtered.length === 1 ? "product" : "products"}</p>
              <select id="dept-sort">
                <option value="popularity">Most popular</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="discount">Biggest deals</option>
              </select>
            </div>
            <div id="dept-grid">${productGrid(shelfList, 3)}</div>
          </div>
        </div>
      </div>

      <!-- New Arrivals -->
      ${newest.length ? `<section class="section section-muted"><div class="container">${sectionHeading("New arrivals", "Fresh to the department.", "#/department/"+dept.slug+"?sort=newest", "See all new")}${productGrid(newest)}</div></section>` : ""}

      <!-- Deals -->
      ${deals.length ? `<section class="section container">${sectionHeading("Department deals", "Save more in "+escapeHtml(dept.name)+".", "#/department/"+dept.slug+"?sort=discount", "All deals")}${productGrid(deals)}</section>` : ""}
    `;
  }

  function wireDeptFilters(slug) {
    const products_for_dept = products.filter(p => {
      if (slug === "deals") return (p.discount || 0) >= 10;
      const dept = deptBySlug(slug);
      return dept && (p.department || "").toLowerCase() === dept.name.toLowerCase();
    });

    function applyFilters() {
      const subcat   = document.querySelector('input[name="dept-subcat"]:checked')?.value || "";
      const min      = parseFloat(document.getElementById("dept-min")?.value) || 0;
      const max      = parseFloat(document.getElementById("dept-max")?.value) || Infinity;
      const rating   = parseFloat(document.getElementById("dept-rating")?.value) || 0;
      const avail    = document.getElementById("dept-available")?.checked;
      const sortVal  = document.getElementById("dept-sort")?.value || "popularity";
      const checked  = [...document.querySelectorAll(".dept-brand-check:checked")].map(el => el.value);

      let res = products_for_dept.filter(p => {
        if (subcat && p.category !== subcat) return false;
        const pr = getPrice(p);
        if (pr < min || pr > max) return false;
        if (rating && p.rating < rating) return false;
        if (avail && p.stockStatus === "out-of-stock") return false;
        if (checked.length && !checked.includes(p.brand)) return false;
        return true;
      });

      const sorters = {
        popularity: (a,b) => b.popularity - a.popularity,
        newest:     (a,b) => b.createdAt.localeCompare(a.createdAt),
        "price-asc":(a,b) => getPrice(a) - getPrice(b),
        "price-desc":(a,b)=> getPrice(b) - getPrice(a),
        discount:   (a,b) => b.discount - a.discount
      };
      res.sort(sorters[sortVal] || sorters.popularity);

      const grid  = document.getElementById("dept-grid");
      const count = document.getElementById("dept-count");
      if (grid)  grid.innerHTML  = productGrid(res, 3);
      if (count) count.textContent = `${res.length} ${res.length === 1 ? "product" : "products"}`;

      // Re-wire add-to-cart on new cards
      wireCardActions();
    }

    // Listen to all filter controls
    document.querySelectorAll('input[name="dept-subcat"]').forEach(el => el.addEventListener("change", () => {
      const v = el.value;
      go(v ? `#/department/${slug}/${encodeURIComponent(v)}` : `#/department/${slug}`);
    }));
    ["dept-min","dept-max","dept-rating","dept-available","dept-sort"].forEach(id => {
      document.getElementById(id)?.addEventListener("change", applyFilters);
    });
    document.querySelectorAll(".dept-brand-check").forEach(el => el.addEventListener("change", applyFilters));
  }

  // ─── Home page ────────────────────────────────────────────────────────────
  function homePage() {
    const trending = [...products].sort((a,b) => b.popularity - a.popularity).slice(0,4);
    const newest   = [...products].sort((a,b) => b.createdAt.localeCompare(a.createdAt)).slice(0,4);
    const deals    = [...products].filter(p => p.discount > 0).sort((a,b) => b.discount - a.discount).slice(0,4);

    return `${renderHeroSlider()}

    <section class="section container">
      ${brandStripMarkup("electronics", "home-brand-strip", 8)}
    </section>

    <!-- Shop by Department grid -->
    <section class="section container">
      ${sectionHeading("Shop by department", "Find exactly what you need.", "#/shop", "Browse all")}
      <div class="dept-grid">
        ${DEPARTMENTS.map(d => `
          <a class="dept-tile" href="#/department/${d.slug}">
            <div class="dept-tile-media media-skeleton">
              ${img(d.heroImage, d.heroAlt, { widths:[300,500,700], defaultWidth:500, sizes:"(max-width:640px) 46vw,(max-width:900px) 30vw,200px" })}
            </div>
            <div class="dept-tile-info">
              <span class="dept-tile-icon" aria-hidden="true">${escapeHtml(d.icon)}</span>
              <span class="dept-tile-name">${escapeHtml(d.name)}</span>
            </div>
          </a>`).join("")}
          <a class="dept-tile" href="#/department/home-kitchen">
            <div class="dept-tile-media media-skeleton">
              <img src="images/home.svg" alt="Home essentials" loading="lazy">
            </div>
            <div class="dept-tile-info">
              <span class="dept-tile-icon" aria-hidden="true">🏡</span>
              <span class="dept-tile-name">Home</span>
            </div>
          </a>
      </div>
    </section>

    <section class="section section-muted"><div class="container">
      ${sectionHeading("Everyone's favourites", "Customer top picks.", "#/shop?sort=popularity", "See all")}
      ${productGrid(trending)}
    </div></section>

    <section class="section container">
      ${sectionHeading("Fresh arrivals", "New to the shop.", "#/shop?sort=newest", "Explore new")}
      ${productGrid(newest)}
    </section>

    <section class="section section-muted"><div class="container">
      <div class="deals-banner">
        <div class="deals-banner-copy">
          <span class="eyebrow eyebrow-light">Limited-time offers</span>
          <h2>A good find, for a little less.</h2>
          <p>Discover this week's deals across home, tech, gaming, and more.</p>
          <a class="button" href="#/department/deals">Shop the deals →</a>
        </div>
        <div class="deals-banner-media media-skeleton">
          ${img("https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=900&q=80", "Bright sale tags and shopping bags on colourful background", { widths:[400,720,1000], defaultWidth:720, sizes:"(max-width:640px) 92vw, 440px" })}
        </div>
      </div>
      <div style="height:22px"></div>${productGrid(deals)}
    </div></section>

    <section class="section container"><div class="trust-row">
      <div class="trust-item"><span class="trust-icon" aria-hidden="true">✓</span><div><strong>Secure checkout</strong><span>Your order details stay in your browser.</span></div></div>
      <div class="trust-item"><span class="trust-icon" aria-hidden="true">↗</span><div><strong>Free shipping</strong><span>On orders over ${money(config.freeShippingThreshold || 75)}.</span></div></div>
      <div class="trust-item"><span class="trust-icon" aria-hidden="true">↺</span><div><strong>Easy returns</strong><span>30-day hassle-free returns.</span></div></div>
    </div></section>

    <section class="section container"><div class="newsletter-banner">
      <div>
        <span class="eyebrow">Stay in the loop</span>
        <h2>Good things in your inbox.</h2>
        <p>New finds, deals, and the occasional surprise. No spam.</p>
        <form class="newsletter-form" data-form-kind="newsletter" style="margin-top:18px">
          <label class="sr-only" for="home-email">Email address</label>
          <input id="home-email" type="email" name="email" placeholder="Your email address" required>
          <button type="submit" aria-label="Subscribe">→</button>
        </form>
        <p class="form-message" aria-live="polite"></p>
      </div>
      <div class="newsletter-media media-skeleton">
        ${img("https://images.unsplash.com/photo-1607082349566-187342175e2f?auto=format&fit=crop&w=900&q=80", "Person browsing on smartphone next to deliveries on bright desk", { widths:[400,700,900], defaultWidth:700, sizes:"(max-width:640px) 92vw, 460px" })}
      </div>
    </div></section>`;
  }

  // ─── Shop / search page ───────────────────────────────────────────────────
  function brandSectionLabel(section) {
    return brandStore?.SECTION_LABELS?.[section] || ({
      gaming: "Gaming",
      home: "Home",
      electronics: "Electronics",
      fashion: "Fashion",
      "home-kitchen": "Home & Kitchen",
      beauty: "Beauty",
      deals: "Today's Deals",
      kids: "Kids"
    })[section] || "Brands";
  }

  function brandFilterMarkup(section, prefix = "shop") {
    return `<div class="filter-group brand-filter-group" data-brand-section="${escapeHtml(section)}">
      <h3>Brand <span class="brand-selected-count" id="${prefix}-brand-selected-count">0 selected</span></h3>
      <label class="sr-only" for="${prefix}-brand-search">Search brands</label>
      <input class="brand-filter-search" id="${prefix}-brand-search" type="search" placeholder="Search brands" autocomplete="off">
      <div class="brand-filter-options" id="${prefix}-brand-options">
        ${Array.from({ length: 6 }, () => `<span class="brand-option-skeleton"></span>`).join("")}
      </div>
      <button class="brand-filter-more" type="button" data-action="brand-filter-more" data-prefix="${prefix}">Show more</button>
      <button class="button button-primary button-full brand-filter-apply" type="button" data-action="brand-filter-apply" data-prefix="${prefix}">Apply brand filters</button>
      <button class="brand-clear" type="button" data-action="brand-filter-clear" data-prefix="${prefix}">Clear brands</button>
    </div>`;
  }

  async function hydrateBrandFilter(section, prefix = "shop", limit = 8) {
    if (!brandStore) return;
    const target = document.getElementById(`${prefix}-brand-options`);
    if (!target) return;
    try {
      const brands = await brandStore.loadSection(section);
      const available = [...brands].sort((a, b) => {
        const countDiff = countBrandProducts(b.name) - countBrandProducts(a.name);
        return countDiff || (b.popularity || 0) - (a.popularity || 0) || a.name.localeCompare(b.name);
      });
      target.dataset.allBrands = "1";
      target._brands = available;
      target._limit = limit;

      const searchInput = document.getElementById(`${prefix}-brand-search`);
      let searchTimer = null;
      const renderOptions = () => {
        const term = searchInput?.value.trim().toLowerCase() || "";
        const matches = term
          ? available.filter((brand) => brand.name.toLowerCase().includes(term))
          : available;
        const visible = term ? matches : matches.slice(0, target._limit);
        const selected = new Set((shopState.brandSelections || []).map((name) => name.toLowerCase()));
        target.innerHTML = visible.length
          ? visible.map((brand) => `<label><input type="checkbox" class="${prefix}-brand-check" value="${escapeHtml(brand.name)}" ${selected.has(brand.name.toLowerCase()) ? "checked" : ""}> ${escapeHtml(brand.name)}</label>`).join("")
          : `<p class="brand-filter-empty">No brands found.</p>`;
        target.querySelectorAll("input[type='checkbox']").forEach((checkbox) => {
          checkbox.addEventListener("change", () => {
            const count = document.getElementById(`${prefix}-brand-selected-count`);
            if (count) {
              const checkedCount = document.querySelectorAll(`.${prefix}-brand-check:checked`).length;
              count.textContent = `${checkedCount} selected`;
            }
          });
        });
      };

      renderOptions();
      if (searchInput) {
        searchInput.addEventListener("input", () => {
          clearTimeout(searchTimer);
          searchTimer = setTimeout(renderOptions, 180);
        });
      }
      target._renderOptions = renderOptions;
    } catch (error) {
      console.error(`Could not load brand filter for ${section}.`, error);
      target.innerHTML = `<p class="brand-filter-empty">Brands unavailable.</p>`;
    }
  }

  function brandDirectoryPage(section) {
    if (!brandStore?.SECTION_LABELS[section]) return notFound();
    return `<div class="container page-shell brand-directory-page">
      <div class="breadcrumbs"><a href="#/">Home</a> / <a href="#/department/${escapeHtml(section === "beauty" ? "beauty-health" : section === "kids" ? "toys-kids" : section === "home-kitchen" ? "home-kitchen" : section)}">${brandSectionLabel(section)}</a> / <span>Brands</span></div>
      <div class="brand-directory-heading">
        <div><span class="eyebrow">Discover ${escapeHtml(brandSectionLabel(section))}</span><h1 class="page-title">A-Z Brand Directory</h1></div>
        <p id="brand-directory-total">Loading brand count…</p>
      </div>
      <div class="brand-directory-toolbar">
        <label class="sr-only" for="brand-directory-search">Search brands</label>
        <input id="brand-directory-search" type="search" placeholder="Search brand names">
        <button class="button button-outline" type="button" data-action="brand-directory-clear">Clear</button>
      </div>
      <nav class="brand-alphabet" aria-label="Brand alphabet">
        ${["#",..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((letter) => `<button type="button" data-action="brand-letter" data-letter="${letter}" aria-label="Filter brands beginning with ${letter}">${letter}</button>`).join("")}
      </nav>
      <div id="brand-directory-grid" class="brand-directory-grid" aria-live="polite">
        ${Array.from({ length: 12 }, () => `<div class="brand-directory-card brand-card-skeleton"></div>`).join("")}
      </div>
      <div class="brand-directory-pagination" id="brand-directory-pagination"></div>
    </div>`;
  }

  async function hydrateBrandDirectory(section) {
    if (!brandStore) return;
    const grid = document.getElementById("brand-directory-grid");
    const pagination = document.getElementById("brand-directory-pagination");
    const total = document.getElementById("brand-directory-total");
    const searchInput = document.getElementById("brand-directory-search");
    if (!grid) return;
    let letter = "";
    let term = "";
    let page = 1;
    let timer = null;

    const brands = await brandStore.loadSection(section);
    total.textContent = `${brands.length} brands`;

    const render = () => {
      let filtered = [...brands];
      if (term) filtered = brandStore.searchBrands(filtered, term);
      if (letter && letter !== "#") filtered = filtered.filter((brand) => brand.name.toUpperCase().startsWith(letter));
      if (letter === "#") filtered = filtered.filter((brand) => !/^[A-Z]/i.test(brand.name));
      filtered.sort((a, b) => a.name.localeCompare(b.name));
      const pages = Math.max(1, Math.ceil(filtered.length / 60));
      page = Math.min(page, pages);
      const records = filtered.slice((page - 1) * 60, page * 60);
      grid.innerHTML = records.length
        ? records.map((brand) => `<article class="brand-directory-card">${brandLogoMarkup(brand, { size: "large" })}<div><h2>${escapeHtml(brand.name)}</h2><p>${countBrandProducts(brand.name)} products</p><a class="text-link" href="#/${encodeURIComponent(section)}/brand/${encodeURIComponent(brand.id)}">Shop brand →</a></div></article>`).join("")
        : `<div class="empty-state brand-directory-empty"><h2>No brands found</h2><p>Try another name or clear the filters.</p></div>`;
      pagination.innerHTML = pages > 1
        ? `<button type="button" data-action="brand-page-prev" ${page === 1 ? "disabled" : ""}>Previous</button><span>Page ${page} of ${pages}</span><button type="button" data-action="brand-page-next" ${page === pages ? "disabled" : ""}>Next</button>`
        : "";
      pagination.querySelector('[data-action="brand-page-prev"]')?.addEventListener("click", () => {
        if (page > 1) { page--; render(); }
      });
      pagination.querySelector('[data-action="brand-page-next"]')?.addEventListener("click", () => {
        page++; render();
      });
      document.querySelectorAll(".brand-alphabet button").forEach((button) => {
        button.classList.toggle("is-active", button.dataset.letter === letter);
        button.setAttribute("aria-current", button.dataset.letter === letter ? "true" : "false");
        button.onclick = () => {
          letter = button.dataset.letter || "";
          page = 1;
          render();
        };
      });
    };

    searchInput?.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        term = searchInput.value.trim();
        page = 1;
        render();
      }, 180);
    });
    render();
    grid._brandDirectoryRender = render;
  }

  function brandPage(section, brandId) {
    if (!brandStore?.SECTION_LABELS[section]) return notFound();
    return `<div class="container page-shell" id="brand-page-shell" data-section="${escapeHtml(section)}" data-brand-id="${escapeHtml(brandId)}">
      <div class="brand-page-loading"><div class="brand-hero-skeleton"></div><div class="brand-products-skeleton"></div></div>
    </div>`;
  }

  async function hydrateBrandPage(section, brandId) {
    const shell = document.getElementById("brand-page-shell");
    if (!shell) return;
    try {
      const brands = await brandStore.loadSection(section);
      const brand = brands.find((item) => item.id === brandId);
      if (!brand) {
        shell.innerHTML = `<div class="empty-state"><h1 class="page-title">Brand not found</h1><p>This brand is not available in ${escapeHtml(brandSectionLabel(section))}.</p><a class="button button-primary" href="#/${encodeURIComponent(section)}/brands">Browse brands</a></div>`;
        return;
      }
      let brandProducts = products.filter((product) => String(product.brand || "").toLowerCase() === brand.name.toLowerCase());
      const sort = routeInfo().query.get("sort") || "popularity";
      const sorters = {
        popularity: (a, b) => b.popularity - a.popularity,
        newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
        "price-asc": (a, b) => getPrice(a) - getPrice(b),
        "price-desc": (a, b) => getPrice(b) - getPrice(a),
        discount: (a, b) => b.discount - a.discount
      };
      brandProducts.sort(sorters[sort] || sorters.popularity);
      const pageSize = 9;
      const page = Math.max(1, Number(routeInfo().query.get("page")) || 1);
      const pages = Math.max(1, Math.ceil(brandProducts.length / pageSize));
      const currentPage = Math.min(page, pages);
      const pageProducts = brandProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);
      shell.innerHTML = `<div class="breadcrumbs"><a href="#/">Home</a> / <a href="#/${encodeURIComponent(section)}/brands">${escapeHtml(brandSectionLabel(section))} Brands</a> / <span>${escapeHtml(brand.name)}</span></div>
        <section class="brand-page-hero">
          ${brandLogoMarkup(brand, { size: "hero" })}
          <div><span class="eyebrow">${escapeHtml(brand.country || "Global brand")}</span><h1>${escapeHtml(brand.name)}</h1><p>${escapeHtml(brand.description || `${brand.name} brand collection at SinoMart.`)}</p></div>
        </section>
        ${brand.sections?.length ? `<div class="brand-related-sections"><strong>Shop in:</strong>${brand.sections.map((item) => `<a href="#/${encodeURIComponent(item)}/brands">${escapeHtml(brandSectionLabel(item))}</a>`).join("")}</div>` : ""}
        <div class="brand-products-heading">
          <div><h2>${brandProducts.length} ${brandProducts.length === 1 ? "product" : "products"}</h2></div>
          <label class="sr-only" for="brand-sort">Sort brand products</label>
          <select id="brand-sort"><option value="popularity" ${sort === "popularity" ? "selected" : ""}>Most popular</option><option value="newest" ${sort === "newest" ? "selected" : ""}>Newest</option><option value="price-asc" ${sort === "price-asc" ? "selected" : ""}>Price: low to high</option><option value="price-desc" ${sort === "price-desc" ? "selected" : ""}>Price: high to low</option><option value="discount" ${sort === "discount" ? "selected" : ""}>Biggest deals</option></select>
        </div>
        ${brandProducts.length ? `${productGrid(pageProducts)}${pages > 1 ? `<nav class="pagination" aria-label="Brand product pages">${Array.from({ length: pages }, (_, index) => `<button type="button" data-action="brand-product-page" data-page="${index + 1}" ${currentPage === index + 1 ? 'aria-current="page"' : ""}>${index + 1}</button>`).join("")}</nav>` : ""}` : `<div class="empty-state"><h2>No products available yet</h2><p>We do not have products for ${escapeHtml(brand.name)} in this collection right now.</p><a class="button button-primary" href="#/${encodeURIComponent(section)}/brands">Browse other brands</a></div>`}`;
      document.getElementById("brand-sort")?.addEventListener("change", (event) => {
        go(`/${section}/brand/${brandId}?sort=${encodeURIComponent(event.target.value)}`);
      });
      wireCardActions();
    } catch (error) {
      console.error("Could not load brand page.", error);
      shell.innerHTML = `<div class="empty-state"><h1 class="page-title">Brand unavailable</h1><p>Please try again in a moment.</p></div>`;
    }
  }

  function shopPage(query, searchMode) {
    if (!shopState.initialized || shopState.searchMode !== searchMode || shopState.routeKey !== location.hash) {
      shopState = {
        initialized: true, searchMode, routeKey: location.hash,
        category: query.get("category") || "",
        department: query.get("department") || "",
        min: query.get("min") || "", max: query.get("max") || "",
        rating: query.get("rating") || "",
        available: query.get("available") === "true",
        sort: query.get("sort") || "popularity",
        page: 1, search: query.get("q") || "",
        brandSelections: query.getAll?.("brand") || [],
        brandExpanded: false
      };
    }
    const categories = [...new Set(products.map(p => p.category))];
    let filtered = products.filter(p => {
      if (searchMode && shopState.search) {
        const t = `${p.name} ${p.category} ${p.department || ""} ${p.description} ${p.brand || ""}`.toLowerCase();
        if (!t.includes(shopState.search.toLowerCase())) return false;
      }
      if (shopState.category && p.category !== shopState.category) return false;
      if (shopState.min !== "" && getPrice(p) < Number(shopState.min)) return false;
      if (shopState.max !== "" && getPrice(p) > Number(shopState.max)) return false;
      if (shopState.rating && p.rating < Number(shopState.rating)) return false;
      if (shopState.available && p.stockStatus === "out-of-stock") return false;
      if ((shopState.brandSelections || []).length &&
          !shopState.brandSelections.some((brand) => String(p.brand || "").toLowerCase() === brand.toLowerCase())) return false;
      return true;
    });
    const sorters = {
      popularity:(a,b) => b.popularity - a.popularity,
      newest:    (a,b) => b.createdAt.localeCompare(a.createdAt),
      "price-asc":(a,b) => getPrice(a)-getPrice(b),
      "price-desc":(a,b) => getPrice(b)-getPrice(a),
      discount:  (a,b) => b.discount-a.discount
    };
    filtered.sort(sorters[shopState.sort] || sorters.popularity);
    const pageSize = 9;
    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    shopState.page = Math.min(shopState.page, pages);
    const pg = filtered.slice((shopState.page-1)*pageSize, shopState.page*pageSize);
    const title = searchMode
      ? `Search results${shopState.search ? ` for "${escapeHtml(shopState.search)}"` : ""}`
      : (shopState.category || "Shop all");
    const shopBrandSection = ({
      Electronics: "electronics",
      Fashion: "fashion",
      "Home & Kitchen": "home-kitchen",
      Beauty: "beauty",
      "Toys & Games": "kids",
      Gaming: "gaming",
      Sports: "home"
    })[shopState.category] || "electronics";

    return `<div class="container page-shell">
      <div class="breadcrumbs"><a href="#/">Home</a> / <span>${searchMode ? "Search" : "Shop"}</span></div>
      <h1 class="page-title">${title}</h1>
      ${searchMode ? `<form class="search-page-form" id="results-search"><label class="sr-only" for="results-search-input">Search</label><input id="results-search-input" type="search" value="${escapeHtml(shopState.search)}" placeholder="What are you looking for?"><button class="button button-primary" type="submit">Search</button></form>` : `<p class="page-intro">Browse our full collection across all departments.</p>`}
      <div class="shop-layout">
        <aside class="filter-panel" aria-label="Product filters">
          <h2>Filter by</h2>
          <div class="filter-group filter-category">
            <h3>Category</h3>
            ${categories.slice(0,12).map(c => `<label><input type="radio" name="filter-category" value="${escapeHtml(c)}" ${shopState.category===c?"checked":""}> ${escapeHtml(c)}</label>`).join("")}
            <label><input type="radio" name="filter-category" value="" ${!shopState.category?"checked":""}> All categories</label>
          </div>
          <div class="filter-group">
            <h3>Price</h3>
            <div class="price-inputs">
              <label class="sr-only" for="min-price">Min</label><input type="number" id="min-price" min="0" placeholder="Min" value="${escapeHtml(shopState.min)}">
              <label class="sr-only" for="max-price">Max</label><input type="number" id="max-price" min="0" placeholder="Max" value="${escapeHtml(shopState.max)}">
            </div>
          </div>
          <div class="filter-group">
            <h3>Rating</h3>
            <select id="rating-filter">
              <option value="">Any rating</option>
              <option value="4" ${shopState.rating==="4"?"selected":""}>4★ &amp; up</option>
              <option value="4.5" ${shopState.rating==="4.5"?"selected":""}>4.5★ &amp; up</option>
            </select>
          </div>
          <div class="filter-group">
            <h3>Availability</h3>
            <label><input id="available-filter" type="checkbox" ${shopState.available?"checked":""}> In stock</label>
          </div>
          ${brandFilterMarkup(shopBrandSection, "shop")}
        </aside>
        <div class="shop-results">
          <div class="shop-toolbar">
            <p>${filtered.length} ${filtered.length===1?"product":"products"}</p>
            <select id="sort-products">
              <option value="popularity" ${shopState.sort==="popularity"?"selected":""}>Most popular</option>
              <option value="newest" ${shopState.sort==="newest"?"selected":""}>Newest</option>
              <option value="price-asc" ${shopState.sort==="price-asc"?"selected":""}>Price: low to high</option>
              <option value="price-desc" ${shopState.sort==="price-desc"?"selected":""}>Price: high to low</option>
              <option value="discount" ${shopState.sort==="discount"?"selected":""}>Biggest deals</option>
            </select>
          </div>
          ${productGrid(pg, 3)}
          ${pages > 1 ? `<nav class="pagination" aria-label="Pages">${Array.from({length:pages},(_,i) => `<button data-action="page" data-page="${i+1}" aria-current="${shopState.page===i+1?"page":"false"}">${i+1}</button>`).join("")}</nav>` : ""}
        </div>
      </div>
    </div>`;
  }

  // ─── Product detail ───────────────────────────────────────────────────────
  function productPage(id) {
    const product = productById(decodeURIComponent(id));
    if (!product) return notFound();
    const related  = products.filter(p => p.category === product.category && p.id !== product.id).slice(0,4);
    const avail    = product.stockStatus !== "out-of-stock";
    const specs    = Object.entries(product.specs || {});
    const variants = Object.entries(product.variants || {});
    const imgs     = getImages(product);
    const alts     = getAlts(product);
    const deptLink = product.department
      ? `<a href="#/department/${(product.department||"").toLowerCase().replace(/[^a-z0-9]+/g,"-")}">${escapeHtml(product.department)}</a> / `
      : "";

    return `<div class="container page-shell">
      <div class="breadcrumbs"><a href="#/">Home</a> / ${deptLink}<a href="#/shop?category=${encodeURIComponent(product.category)}">${escapeHtml(product.category)}</a> / <span>${escapeHtml(product.name)}</span></div>
      <section class="product-detail">
        <div class="product-gallery">
          <div class="gallery-main media-skeleton">
            <button type="button" data-action="zoom-image" aria-label="Toggle zoom">
              ${img(imgs[0], alts[0], { id:"product-main-image", widths:[480,800,1200], defaultWidth:900, sizes:"(max-width:640px) 94vw, 560px", eager:true })}
            </button>
            <span class="zoom-hint" aria-hidden="true">Click to zoom</span>
          </div>
          <div class="gallery-thumbs">
            ${imgs.map((im, i) => `
              <button class="media-skeleton" data-action="gallery-image" data-image="${escapeHtml(im)}" data-alt="${escapeHtml(alts[i]||product.name)}" aria-label="View image ${i+1}" aria-pressed="${i===0}">
                ${img(im, alts[i]||"", { widths:[120,200], defaultWidth:160, sizes:"72px" })}
              </button>`).join("")}
          </div>
        </div>
        <div class="detail-info">
          <p class="product-category">${escapeHtml(product.category)}</p>
          ${product.brand ? `<p class="product-brand">${escapeHtml(product.brand)}</p>` : ""}
          <h1>${escapeHtml(product.name)}</h1>
          <div class="rating">${stars(product.rating)} <span>${escapeHtml(product.reviewCount)} reviews</span></div>
          <div class="detail-price">
            <span class="price">${money(getPrice(product))}</span>
            ${product.discount ? `<span class="old-price">${money(product.price)}</span><span class="sale-badge-inline">Save ${escapeHtml(product.discount)}%</span>` : ""}
            ${isNew(product) ? `<span class="new-badge-inline">New</span>` : ""}
          </div>
          <p>${escapeHtml(product.description)}</p>
          <dl class="spec-list">${specs.map(([k,v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join("")}</dl>
          ${variants.map(([n,vs],i) => `
            <div class="variant-field">
              <label for="variant-${i}">${escapeHtml(n)}</label>
              <select id="variant-${i}" data-variant-name="${escapeHtml(n)}">
                ${vs.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join("")}
              </select>
            </div>`).join("")}
          <div class="quantity-control">
            <button data-action="detail-quantity" data-delta="-1" aria-label="Decrease">−</button>
            <input id="detail-quantity" type="number" min="1" max="99" value="1" aria-label="Quantity">
            <button data-action="detail-quantity" data-delta="1" aria-label="Increase">+</button>
          </div>
          <div class="detail-buttons">
            <button class="button button-accent" data-action="detail-add" data-id="${escapeHtml(product.id)}" ${avail?"":"disabled"}>Add to cart</button>
            <button class="button button-primary" data-action="buy-now" data-id="${escapeHtml(product.id)}" ${avail?"":"disabled"}>Buy now</button>
          </div>
          <p class="stock-text${avail?"":" out"}">${product.stockStatus==="in-stock"?"✓ In stock":"product.stockStatus"==="low-stock"?"Only a few left":"Currently out of stock"}</p>
          <div class="shipping-note">Free shipping over ${money(config.freeShippingThreshold||75)} · 30-day returns · <a class="text-link" href="#/contact">Get help</a></div>
        </div>
      </section>
      <section class="related-section">${sectionHeading("You might also like", `More in ${escapeHtml(product.category)}.`)}${productGrid(related)}</section>
    </div>`;
  }

  // ─── Cart ─────────────────────────────────────────────────────────────────
  function cartItemsMarkup() {
    return cart.map(item => {
      const p = productById(item.id);
      if (!p) return "";
      const varTxt = item.variant ? Object.entries(item.variant).map(([k,v]) => `${k}: ${v}`).join(" · ") : "";
      const imgs = getImages(p); const alts = getAlts(p);
      return `<article class="cart-item">
        <a class="cart-thumb-wrap media-skeleton" href="#/product/${encodeURIComponent(p.id)}">
          ${img(imgs[0], alts[0], { widths:[120,200], defaultWidth:180, sizes:"92px" })}
        </a>
        <div>
          <h2><a href="#/product/${encodeURIComponent(p.id)}">${escapeHtml(p.name)}</a></h2>
          <p>${escapeHtml(varTxt || p.category)}</p>
          <div class="quantity-control">
            <button data-action="cart-quantity" data-id="${escapeHtml(item.id)}" data-variant="${escapeHtml(JSON.stringify(item.variant||{}))}" data-delta="-1" aria-label="Decrease">−</button>
            <input aria-label="Quantity" value="${item.quantity}" readonly>
            <button data-action="cart-quantity" data-id="${escapeHtml(item.id)}" data-variant="${escapeHtml(JSON.stringify(item.variant||{}))}" data-delta="1" aria-label="Increase">+</button>
          </div>
        </div>
        <div class="cart-item-end">
          <strong class="price">${money(getPrice(p) * item.quantity)}</strong>
          <button class="remove-link" data-action="remove-cart" data-id="${escapeHtml(item.id)}" data-variant="${escapeHtml(JSON.stringify(item.variant||{}))}">Remove</button>
        </div>
      </article>`;
    }).join("");
  }

  function cartTotals() {
    const sub = cart.reduce((s, item) => {
      const p = productById(item.id);
      return s + (p ? getPrice(p) * item.quantity : 0);
    }, 0);
    let disc = 0;
    if (coupons[activeCoupon]?.type === "percent") disc = sub * coupons[activeCoupon].value / 100;
    const thr = Number(config.freeShippingThreshold) || 75;
    const ship = sub === 0 || sub >= thr || coupons[activeCoupon]?.type === "shipping"
      ? 0 : (Number(config.flatShippingRate) || 0);
    return { subtotal: sub, discount: disc, shipping: ship, total: sub - disc + ship };
  }

  function totalsMarkup() {
    const t = cartTotals();
    return `<div class="summary-line"><span>Subtotal</span><strong>${money(t.subtotal)}</strong></div>
      ${t.discount ? `<div class="summary-line"><span>Coupon (${escapeHtml(activeCoupon)})</span><strong>−${money(t.discount)}</strong></div>` : ""}
      <div class="summary-line"><span>Shipping</span><strong>${t.shipping ? money(t.shipping) : "Free"}</strong></div>
      <div class="summary-line total"><span>Total</span><strong>${money(t.total)}</strong></div>`;
  }

  function cartPage() {
    const empty = !cart.some(item => productById(item.id));
    return `<div class="container page-shell">
      <div class="breadcrumbs"><a href="#/">Home</a> / <span>Cart</span></div>
      <h1 class="page-title">Your cart</h1>
      ${empty
        ? `<div class="empty-state"><h2>Your cart is empty.</h2><p>Start exploring our departments.</p><a class="button button-primary" href="#/shop">Browse all products</a></div>`
        : `<div class="cart-layout">
            <div class="cart-items">${cartItemsMarkup()}</div>
            <aside class="summary-card">
              <h2>Order summary</h2>${totalsMarkup()}
              <form class="coupon-form" id="coupon-form">
                <label class="sr-only" for="coupon-code">Coupon code</label>
                <input id="coupon-code" name="coupon" placeholder="Coupon code" value="${escapeHtml(activeCoupon)}">
                <button type="submit">Apply</button>
              </form>
              <p class="coupon-message" id="coupon-message" aria-live="polite"></p>
              <a class="button button-accent button-full" href="#/checkout">Checkout →</a>
              <p style="margin:12px 0 0;color:#667085;font-size:11px">Shipping calculated at checkout.</p>
            </aside>
          </div>`}
    </div>`;
  }

  // ─── Checkout ─────────────────────────────────────────────────────────────
  function checkoutPage() {
    if (!cart.length) return `<div class="container page-shell"><div class="empty-state"><h2>Nothing to check out.</h2><p>Add items to your cart first.</p><a class="button button-primary" href="#/shop">Shop now</a></div></div>`;
    const phone = config.whatsappPhone || "";
    const info = phone
      ? "Your order will open in WhatsApp to our configured number. Review and send it there."
      : "Your order message will open in WhatsApp. Add your phone number to config.js to direct it automatically.";
    return `<div class="container page-shell">
      <div class="breadcrumbs"><a href="#/">Home</a> / <a href="#/cart">Cart</a> / <span>Checkout</span></div>
      <h1 class="page-title">Guest checkout</h1>
      <p class="page-intro">No account needed. Just your details and your order goes via WhatsApp.</p>
      <div class="checkout-layout">
        <form class="form-card" id="checkout-form">
          <h2>Shipping details</h2>
          <div class="field-grid">
            <div class="form-field"><label for="customer-name">Full name *</label><input id="customer-name" name="name" autocomplete="name" required></div>
            <div class="form-field"><label for="customer-phone">Phone *</label><input id="customer-phone" name="phone" type="tel" autocomplete="tel" required></div>
            <div class="form-field full"><label for="customer-email">Email *</label><input id="customer-email" name="email" type="email" autocomplete="email" required></div>
            <div class="form-field full"><label for="customer-address">Street address *</label><input id="customer-address" name="address" autocomplete="street-address" required></div>
            <div class="form-field"><label for="customer-city">City *</label><input id="customer-city" name="city" autocomplete="address-level2" required></div>
            <div class="form-field"><label for="customer-postal">Postal code *</label><input id="customer-postal" name="postal" autocomplete="postal-code" required></div>
            <div class="form-field full"><label for="customer-notes">Order notes (optional)</label><textarea id="customer-notes" name="notes" placeholder="Any special instructions?"></textarea></div>
          </div>
          <button class="button button-accent button-full" type="submit">Send order via WhatsApp →</button>
          <div class="setup-notice">${info}</div>
        </form>
        <aside class="summary-card"><h2>Your order</h2>${cartItemsMarkup()}${totalsMarkup()}<a class="text-link" href="#/cart">← Edit cart</a></aside>
      </div>
    </div>`;
  }

  // ─── Wishlist ─────────────────────────────────────────────────────────────
  function wishlistPage() {
    const saved = wishlist.map(productById).filter(Boolean);
    return `<div class="container page-shell">
      <div class="breadcrumbs"><a href="#/">Home</a> / <span>Wishlist</span></div>
      <h1 class="page-title">Your wishlist</h1>
      <p class="page-intro">Items you've saved for later.</p>
      ${saved.length ? productGrid(saved) : `<div class="empty-state"><h2>Your wishlist is empty.</h2><p>Tap the ♡ on any product to save it here.</p><a class="button button-primary" href="#/shop">Explore products</a></div>`}
    </div>`;
  }

  // ─── Static pages ─────────────────────────────────────────────────────────
  const staticPages = {
    about: ["About SinoMart", `
      <p>SinoMart is a one-stop shop for everything you need across gaming, home, electronics, fashion, beauty, sports, toys, automotive, office, and pet supplies.</p>
      <p>We curate products across 11 departments with hundreds of subcategories so you can find exactly what you need in one place.</p>
      <h2>Our departments</h2>
      <ul>${DEPARTMENTS.map(d => `<li><a class="text-link" href="#/department/${d.slug}">${d.icon} ${d.name}</a> — ${d.description}</li>`).join("")}</ul>
      <h2>How ordering works</h2>
      <p>Browse, add to cart, and send your order via WhatsApp. The store confirms availability and payment directly with you. Cart and wishlist data stay in your browser; account data is handled separately through PHP/MySQL.</p>`],
    faq: ["FAQ", `
      <div class="faq-item"><h2>How do I place an order?</h2><p>Add items to your cart, go to checkout, fill in your details, and send the pre-filled WhatsApp message. The store will confirm and arrange payment with you.</p></div>
      <div class="faq-item"><h2>Do I need an account?</h2><p>No. Accounts are optional. Your cart and wishlist are saved in your browser, while account sign-in enables account features.</p></div>
      <div class="faq-item"><h2>What departments do you have?</h2><p>${DEPARTMENTS.map(d => d.name).join(", ")}.</p></div>
      <div class="faq-item"><h2>How do I use a coupon?</h2><p>Enter your code in the cart. Try WELCOME10 (10% off) or FREESHIP (free shipping).</p></div>
      <div class="faq-item"><h2>What payment methods are accepted?</h2><p>Payment is arranged directly with the store after you send your WhatsApp order. Cash, bank transfer, and other local options are typically available.</p></div>`],
    shipping: ["Shipping & Returns", `
      <h2>Shipping</h2>
      <p>Standard shipping is ${money(Number(config.flatShippingRate)||6.95)}. Orders over ${money(Number(config.freeShippingThreshold)||75)} ship free. Exact timelines are confirmed by the store when it responds to your order.</p>
      <h2>Returns</h2>
      <p>Contact the store within 30 days of delivery for a return. Items must be unused and in original condition.</p>`],
    privacy: ["Privacy Policy", `<p>Your cart and wishlist are stored in your browser's localStorage. Account registration and sign-in are processed by PHP/MySQL on the server; passwords are hashed and account sessions use secure server-side session cookies. When you submit a checkout form, your details are placed in a WhatsApp message that you review before sending. No payment information is stored by the storefront.</p>`],
    terms: ["Terms & Conditions", `<p>This website is a frontend-only storefront. Product data, prices, and availability are sample content. Orders placed via WhatsApp are requests and are not confirmed or paid until the store responds.</p>`]
  };

  function staticPage(slug) {
    const page = staticPages[slug];
    if (!page) return notFound();
    return `<div class="container page-shell">
      <div class="breadcrumbs"><a href="#/">Home</a> / <span>${escapeHtml(page[0])}</span></div>
      <h1 class="page-title">${escapeHtml(page[0])}</h1>
      <div class="content-prose">${page[1]}</div>
    </div>`;
  }

  function contactPage() {
    return `<div class="container page-shell">
      <div class="breadcrumbs"><a href="#/">Home</a> / <span>Contact</span></div>
      <h1 class="page-title">Get in touch</h1>
      <p class="page-intro">Questions about an order, a product, or anything else? We're here.</p>
      <div class="checkout-layout">
        <form class="form-card" data-form-kind="contact">
          <div class="field-grid">
            <div class="form-field"><label for="contact-name">Name *</label><input id="contact-name" name="name" autocomplete="name" required></div>
            <div class="form-field"><label for="contact-email">Email *</label><input id="contact-email" name="email" type="email" autocomplete="email" required></div>
            <div class="form-field full"><label for="contact-subject">Subject *</label><input id="contact-subject" name="subject" required></div>
            <div class="form-field full"><label for="contact-message">Message *</label><textarea id="contact-message" name="message" required></textarea></div>
          </div>
          <button class="button button-primary" type="submit">Send message</button>
          <p class="form-message" aria-live="polite"></p>
        </form>
        <aside class="summary-card">
          <h2>Contact info</h2>
          <p><strong>Email</strong><br><a class="text-link" href="mailto:${escapeHtml(config.contactEmail||"hello@sinomart.example")}">${escapeHtml(config.contactEmail||"hello@sinomart.example")}</a></p>
          <div class="setup-notice">Add a Formspree or Web3Forms endpoint to config.js to receive form submissions directly.</div>
        </aside>
      </div>
    </div>`;
  }

  function notFound() {
    return `<div class="container page-shell"><div class="empty-state">
      <h1 class="page-title">Page not found.</h1>
      <p>Let's get you back on track.</p>
      <a class="button button-primary" href="#/">Go home</a>
    </div></div>`;
  }

  // ─── Metadata ─────────────────────────────────────────────────────────────
  function updateMeta() {
    const { path, query } = routeInfo();
    let title = "SinoMart — Good finds, made simple";
    let desc  = "Discover thoughtful finds for everyday living at SinoMart. Shop electronics, fashion, home, beauty, gaming, toys, sports and more.";

    if (path === "/shop")   title = `${query.get("category") || "Shop all"} — SinoMart`;
    if (path === "/search") title = `Search${query.get("q") ? `: ${query.get("q")}` : ""} — SinoMart`;
    if (path.startsWith("/product/")) {
      const p = productById(decodeURIComponent(path.slice("/product/".length)));
      if (p) { title = `${p.name} — SinoMart`; desc = p.description; }
    }
    if (path.startsWith("/department/")) {
      const parts = path.slice("/department/".length).split("/");
      const dept  = deptBySlug(parts[0]);
      if (dept) {
        title = parts[1]
          ? `${decodeURIComponent(parts[1])} — ${dept.name} — SinoMart`
          : `${dept.name} — SinoMart`;
        desc = dept.description;
      }
    }
    if (/^\/(gaming|home|electronics|fashion|home-kitchen|beauty|deals|kids)\/brands\/?$/.test(path)) {
      const section = path.split("/")[1];
      title = `${brandSectionLabel(section)} Brands — SinoMart`;
      desc = `Browse all ${brandSectionLabel(section)} brands in the SinoMart A-Z brand directory.`;
    }
    if (/^\/(gaming|home|electronics|fashion|home-kitchen|beauty|deals|kids)\/brand\/[^/]+\/?$/.test(path)) {
      const parts = path.split("/");
      const brandId = decodeURIComponent(parts[3]);
      title = `${brandId.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase())} — SinoMart`;
    }
    if (staticPages[path.slice(1)]) title = `${staticPages[path.slice(1)][0]} — SinoMart`;
    if (path === "/cart")     title = "Your cart — SinoMart";
    if (path === "/checkout") title = "Checkout — SinoMart";
    if (path === "/wishlist") title = "Wishlist — SinoMart";
    if (path === "/contact")  title = "Contact — SinoMart";

    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", desc);
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  function render() {
    stopHero();
    const { path, query } = routeInfo();
    if (path !== "/shop" && path !== "/search") shopState.initialized = false;

    if (path === "/")                        { main.innerHTML = homePage(); startHero(); }
    else if (path === "/shop")               { main.innerHTML = shopPage(query, false); }
    else if (path === "/search")             { main.innerHTML = shopPage(query, true); }
    else if (/^\/(gaming|home|electronics|fashion|home-kitchen|beauty|deals|kids)\/brands\/?$/.test(path)) {
      const section = path.split("/")[1];
      main.innerHTML = brandDirectoryPage(section);
      hydrateBrandDirectory(section);
    }
    else if (/^\/(gaming|home|electronics|fashion|home-kitchen|beauty|deals|kids)\/brand\/[^/]+\/?$/.test(path)) {
      const parts = path.split("/");
      const section = parts[1];
      const brandId = decodeURIComponent(parts[3]);
      main.innerHTML = brandPage(section, brandId);
      hydrateBrandPage(section, brandId);
    }
    else if (path.startsWith("/department/")){ renderDeptRoute(path); }
    else if (path.startsWith("/product/"))  { main.innerHTML = productPage(path.slice("/product/".length)); }
    else if (path === "/cart")               { main.innerHTML = cartPage(); }
    else if (path === "/checkout")           { main.innerHTML = checkoutPage(); }
    else if (path === "/wishlist")           { main.innerHTML = wishlistPage(); }
    else if (path === "/contact")            { main.innerHTML = contactPage(); }
    else if (staticPages[path.slice(1)])     { main.innerHTML = staticPage(path.slice(1)); }
    else                                     { main.innerHTML = notFound(); }

    updateMeta();
    updateHeaderCounts();
    document.getElementById("category-nav")?.classList.remove("mobile-open");
    document.getElementById("menu-toggle")?.setAttribute("aria-expanded", "false");
    closeMegaMenu();
    window.scrollTo(0, 0);
    wireShopFilters();
    wireCardActions();
    if (path === "/") hydrateBrandStrip("electronics", "home-brand-strip", 8);
    if (path === "/shop" || path === "/search") {
      const category = query.get("category");
      const section = ({
        Electronics: "electronics",
        Fashion: "fashion",
        "Home & Kitchen": "home-kitchen",
        Beauty: "beauty",
        "Toys & Games": "kids",
        Gaming: "gaming"
      })[category] || "electronics";
      hydrateBrandFilter(section, "shop");
    }
    if (path.startsWith("/department/")) {
      const slug = path.slice("/department/".length).split("/")[0];
      const section = ({
        gaming: "gaming",
        "home-kitchen": "home-kitchen",
        electronics: "electronics",
        fashion: "fashion",
        "beauty-health": "beauty",
        "sports-outdoors": "home",
        "toys-kids": "kids",
        deals: "deals"
      })[slug] || "home";
      hydrateBrandStrip(section, `department-brand-${slug}`, 8);
      hydrateBrandFilter(section, "dept");
    }
  }

  function renderDeptRoute(path) {
    const parts  = path.slice("/department/".length).split("/");
    const slug   = parts[0];
    const subcat = parts[1] ? decodeURIComponent(parts[1]) : "";
    main.innerHTML = departmentPage(slug, subcat);
    wireDeptFilters(slug);
    wireCardActions();
  }

  // ─── Filter wiring ────────────────────────────────────────────────────────
  function wireShopFilters() {
    const update = () => {
      shopState.category  = document.querySelector('input[name="filter-category"]:checked')?.value || "";
      shopState.min       = document.getElementById("min-price")?.value || "";
      shopState.max       = document.getElementById("max-price")?.value || "";
      shopState.rating    = document.getElementById("rating-filter")?.value || "";
      shopState.available = document.getElementById("available-filter")?.checked || false;
      shopState.sort      = document.getElementById("sort-products")?.value || "popularity";
      shopState.page = 1;
      render();
    };
    main.querySelectorAll('input[name="filter-category"]').forEach(el => el.addEventListener("change", update));
    ["min-price","max-price","rating-filter","available-filter","sort-products"].forEach(id => {
      document.getElementById(id)?.addEventListener("change", update);
    });
    const sf = document.getElementById("results-search");
    if (sf) sf.addEventListener("submit", e => {
      e.preventDefault();
      const v = document.getElementById("results-search-input").value.trim();
      shopState = {};
      go(`/search?q=${encodeURIComponent(v)}`);
    });
  }

  function wireCardActions() {
    // Add-to-cart buttons in dynamically injected grids
    main.querySelectorAll(".card-add[data-action='add-cart']").forEach(btn => {
      btn.addEventListener("click", () => addToCart(btn.dataset.id), { once: true });
    });
  }

  // ─── Action helpers ───────────────────────────────────────────────────────
  function variantForProduct() {
    const v = {};
    main.querySelectorAll("[data-variant-name]").forEach(sel => { v[sel.dataset.variantName] = sel.value; });
    return v;
  }

  function addToCart(id, qty = 1, variant = {}) {
    const p = productById(id);
    if (!p || p.stockStatus === "out-of-stock") { showNotice("This item is currently unavailable."); return; }
    const key = JSON.stringify(variant);
    const ex  = cart.find(i => i.id === p.id && JSON.stringify(i.variant||{}) === key);
    if (ex) ex.quantity = Math.min(99, ex.quantity + qty);
    else cart.push({ id: p.id, quantity: Math.min(99, Math.max(1, qty)), variant });
    saveStorage();
    showNotice(`${p.name} added to cart.`);
  }

  function toggleWishlist(id) {
    if (wishlist.includes(id)) wishlist = wishlist.filter(i => i !== id);
    else wishlist.push(id);
    saveStorage();
    const { path } = routeInfo();
    if (path === "/wishlist") { render(); return; }
    const btn = main.querySelector(`.heart-button[data-id="${CSS.escape(id)}"]`);
    if (btn) {
      const liked = wishlist.includes(id);
      btn.textContent = liked ? "♥" : "♡";
      btn.setAttribute("aria-pressed", String(liked));
      btn.setAttribute("aria-label", `${liked ? "Remove from" : "Add to"} wishlist`);
    }
  }

  function adjustCart(id, varStr, delta) {
    let v = {};
    try { v = JSON.parse(varStr || "{}"); } catch {}
    const item = cart.find(e => e.id === id && JSON.stringify(e.variant||{}) === JSON.stringify(v));
    if (!item) return;
    item.quantity = Math.min(99, item.quantity + delta);
    if (item.quantity <= 0) cart = cart.filter(e => e !== item);
    saveStorage(); render();
  }

  function submitCoupon(e) {
    e.preventDefault();
    const code = document.getElementById("coupon-code").value.trim().toUpperCase();
    const msg  = document.getElementById("coupon-message");
    if (!coupons[code]) { msg.textContent = "That code didn't match any offer."; return; }
    activeCoupon = code;
    msg.textContent = coupons[code].type === "percent"
      ? `${code} applied — ${coupons[code].value}% off!`
      : `${code} applied — free shipping!`;
    render();
  }

  function handleCheckout(e) {
    e.preventDefault();
    const form = e.target;
    if (!form.reportValidity()) return;
    const data  = new FormData(form);
    const items = cart.map(item => {
      const p = productById(item.id);
      const v = Object.entries(item.variant||{}).map(([k,v]) => `${k} ${v}`).join(", ");
      return `• ${p.name}${v?` (${v})`:""} × ${item.quantity} — ${money(getPrice(p)*item.quantity)}`;
    }).join("\n");
    const t = cartTotals();
    const msg = [
      "Hello SinoMart! I'd like to place an order:", "",
      items, "",
      `Subtotal: ${money(t.subtotal)}`,
      ...(t.discount ? [`Discount (${activeCoupon}): -${money(t.discount)}`] : []),
      `Shipping: ${t.shipping ? money(t.shipping) : "Free"}`,
      `Total: ${money(t.total)}`, "",
      `Name: ${data.get("name")}`, `Phone: ${data.get("phone")}`,
      `Email: ${data.get("email")}`,
      `Address: ${data.get("address")}, ${data.get("city")} ${data.get("postal")}`,
      data.get("notes") ? `Notes: ${data.get("notes")}` : ""
    ].filter(Boolean).join("\n");
    const ph = String(config.whatsappPhone||"").replace(/\D/g,"");
    window.open(`https://wa.me/${ph}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  }

  async function handleServiceForm(form) {
    const kind = form.dataset.formKind;
    const msgEl = form.querySelector(".form-message");
    const ep = kind === "contact" ? config.contactFormEndpoint : config.newsletterFormEndpoint;
    if (!ep) {
      if (kind === "contact") {
        const d = new FormData(form);
        const sub  = encodeURIComponent(d.get("subject") || "SinoMart contact");
        const body = encodeURIComponent(`From: ${d.get("name")} (${d.get("email")})\n\n${d.get("message")}`);
        location.href = `mailto:${encodeURIComponent(config.contactEmail||"hello@sinomart.example")}?subject=${sub}&body=${body}`;
        if (msgEl) msgEl.textContent = "Your email app should open. Configure a form endpoint in config.js to submit directly.";
      } else if (msgEl) {
        msgEl.textContent = "Newsletter isn't connected yet. Add an endpoint to config.js.";
      }
      return;
    }
    if (msgEl) msgEl.textContent = "Sending…";
    try {
      const res = await fetch(ep, { method:"POST", body: new FormData(form), headers:{ Accept:"application/json" } });
      if (!res.ok) throw new Error(`${res.status}`);
      if (msgEl) msgEl.textContent = kind === "contact" ? "Message sent — thanks!" : "You're on the list!";
      form.reset();
    } catch (err) {
      console.error("Form submission failed.", err);
      if (msgEl) msgEl.textContent = "Couldn't send that. Try emailing us directly.";
    }
  }

  // ─── Mega menu ────────────────────────────────────────────────────────────
  function buildMegaMenu() {
    const existing = document.getElementById("mega-menu");
    if (existing) existing.remove();

    const menu = document.createElement("div");
    menu.id = "mega-menu";
    menu.className = "mega-menu";
    menu.setAttribute("role", "dialog");
    menu.setAttribute("aria-label", "All departments");
    menu.innerHTML = `
      <div class="mega-menu-inner container">
        <div class="mega-dept-list">
          ${DEPARTMENTS.map(d => `
            <a class="mega-dept-item" href="#/department/${d.slug}" data-dept-slug="${d.slug}">
              <span>${escapeHtml(d.name)}</span>
            </a>`).join("")}
        </div>
        <div class="mega-subcat-panel" id="mega-subcat-panel">
          ${DEPARTMENTS.map(d => `
            <div class="mega-dept-subcats" id="mega-${d.slug}" hidden>
              <h3><a href="#/department/${d.slug}">${escapeHtml(d.name)}</a></h3>
              <div class="mega-subcat-grid">
                ${(d.subcategories||[]).map(s => `
                  <a class="mega-subcat-link" href="#/department/${d.slug}/${encodeURIComponent(s.name)}">
                    <div class="mega-subcat-img media-skeleton">
                      ${img(s.image, s.alt, { widths:[80,160], defaultWidth:120, sizes:"60px" })}
                    </div>
                    <span>${escapeHtml(s.name)}</span>
                  </a>`).join("")}
              </div>
              ${d.brands && d.brands.length ? `<div class="mega-brands">${d.brands.map(b => `<span class="mega-brand-tag">${escapeHtml(b)}</span>`).join("")}</div>` : ""}
            </div>`).join("")}
        </div>
      </div>`;

    document.querySelector(".site-header").appendChild(menu);

    // Hover / focus — show dept subcategories panel
    let activeSlug = null;
    menu.querySelectorAll(".mega-dept-item").forEach(item => {
      item.addEventListener("mouseenter", () => showMegaSubcats(item.dataset.deptSlug));
      item.addEventListener("focus",      () => showMegaSubcats(item.dataset.deptSlug));
    });

    function showMegaSubcats(slug) {
      if (slug === activeSlug) return;
      activeSlug = slug;
      menu.querySelectorAll(".mega-dept-subcats").forEach(panel => {
        panel.hidden = panel.id !== `mega-${slug}`;
      });
      menu.querySelectorAll(".mega-dept-item").forEach(item => {
        item.classList.toggle("is-active", item.dataset.deptSlug === slug);
      });
    }

    // Show first department by default
    if (DEPARTMENTS.length) showMegaSubcats(DEPARTMENTS[0].slug);
  }

  function openMegaMenu() {
    const btn  = document.getElementById("all-depts-btn");
    const menu = document.getElementById("mega-menu");
    if (!menu) buildMegaMenu();
    document.getElementById("mega-menu")?.classList.add("is-open");
    btn?.setAttribute("aria-expanded", "true");
  }

  function closeMegaMenu() {
    document.getElementById("mega-menu")?.classList.remove("is-open");
    document.getElementById("all-depts-btn")?.setAttribute("aria-expanded", "false");
  }

  // Close on click outside
  document.addEventListener("click", e => {
    const header = document.querySelector(".site-header");
    if (header && !header.contains(e.target)) closeMegaMenu();
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeMegaMenu();
  });

  // ─── Live search ──────────────────────────────────────────────────────────
  function wireHeaderSearch() {
    const searchInput = document.getElementById("site-search");
    const suggestions = document.getElementById("search-suggestions");
    const form = document.getElementById("search-form");
    if (!searchInput || !suggestions || !form) return;

    form.addEventListener("submit", e => {
      e.preventDefault();
      const v = searchInput.value.trim();
      suggestions.classList.remove("open");
      shopState = {};
      go(`/search?q=${encodeURIComponent(v)}`);
    });

    searchInput.addEventListener("input", () => {
      const term = searchInput.value.trim().toLowerCase();
      if (!term) { suggestions.classList.remove("open"); suggestions.innerHTML = ""; return; }
      const matched = products.filter(p => `${p.name} ${p.category} ${p.department||""} ${p.brand||""}`.toLowerCase().includes(term)).slice(0, 6);
      suggestions.innerHTML = matched.map(p => {
        const imgs = getImages(p); const alts = getAlts(p);
        return `<button class="suggestion" type="button" role="option" data-suggestion-id="${escapeHtml(p.id)}">
          <div class="suggestion-thumb-wrap media-skeleton">
            ${img(imgs[0], alts[0], { widths:[60,120], defaultWidth:80, sizes:"44px" })}
          </div>
          <div class="suggestion-text">
            <span>${escapeHtml(p.name)}</span>
            <small>${money(getPrice(p))}</small>
          </div>
        </button>`;
      }).join("") + `<button class="suggestion" type="button" data-action="search-term" role="option"><span>See all results for "${escapeHtml(searchInput.value.trim())}" →</span></button>`;
      suggestions.classList.add("open");
    });

    suggestions.addEventListener("click", e => {
      const s = e.target.closest("[data-suggestion-id]");
      if (s) { suggestions.classList.remove("open"); go(`/product/${encodeURIComponent(s.dataset.suggestionId)}`); return; }
      if (e.target.closest('[data-action="search-term"]')) form.requestSubmit();
    });

    document.addEventListener("click", e => {
      if (!form.contains(e.target)) suggestions.classList.remove("open");
    });
  }

  // ─── Event delegation ─────────────────────────────────────────────────────
  main.addEventListener("click", e => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === "wishlist")     { toggleWishlist(btn.dataset.id); }
    if (action === "add-cart")     { addToCart(btn.dataset.id); }
    if (action === "detail-add" || action === "buy-now") {
      const qty = Number(document.getElementById("detail-quantity")?.value) || 1;
      addToCart(btn.dataset.id, qty, variantForProduct());
      if (action === "buy-now") go("/checkout");
    }
    if (action === "detail-quantity") {
      const inp = document.getElementById("detail-quantity");
      if (inp) inp.value = Math.max(1, Math.min(99, (Number(inp.value)||1) + Number(btn.dataset.delta)));
    }
    if (action === "cart-quantity") { adjustCart(btn.dataset.id, btn.dataset.variant, Number(btn.dataset.delta)); }
    if (action === "remove-cart") {
      const v = JSON.parse(btn.dataset.variant || "{}");
      cart = cart.filter(i => i.id !== btn.dataset.id || JSON.stringify(i.variant||{}) !== JSON.stringify(v));
      saveStorage(); render();
    }
    if (action === "page") { shopState.page = Number(btn.dataset.page); render(); }
    if (action === "gallery-image") {
      const im = document.getElementById("product-main-image");
      if (im) { im.src = btn.dataset.image; im.alt = btn.dataset.alt || ""; im.classList.remove("zoomed"); }
      main.querySelectorAll(".gallery-thumbs button").forEach(t => t.setAttribute("aria-pressed", String(t === btn)));
    }
    if (action === "zoom-image") { document.getElementById("product-main-image")?.classList.toggle("zoomed"); }
    if (action === "hero-prev")  { stopHero(); setSlide(heroSlideIndex - 1); }
    if (action === "hero-next")  { stopHero(); setSlide(heroSlideIndex + 1); }
    if (action === "hero-dot")   { stopHero(); setSlide(Number(btn.dataset.slide)); }
    if (action === "filter-brand") {
      // Brand chip on department page — scroll to filter sidebar and tick the brand
      const brandChecks = [...document.querySelectorAll(".dept-brand-check")];
      const match = brandChecks.find(c => c.value === btn.dataset.brand);
      if (match) { match.checked = true; match.dispatchEvent(new Event("change", { bubbles: true })); }
    }
    if (action === "brand-filter-more") {
      const target = document.getElementById(`${btn.dataset.prefix}-brand-options`);
      if (target) {
        const expanding = btn.textContent.trim() !== "Show less";
        target._limit = expanding ? Math.max(16, (target._limit || 8) * 2) : 8;
        target._renderOptions?.();
        btn.textContent = expanding ? "Show less" : "Show more";
      }
    }
    if (action === "brand-filter-apply") {
      const prefix = btn.dataset.prefix || "shop";
      const checked = [...document.querySelectorAll(`.${prefix}-brand-check:checked`)].map((input) => input.value);
      if (prefix === "shop") {
        shopState.brandSelections = checked;
        shopState.page = 1;
        render();
      } else {
        const count = document.getElementById("dept-brand-selected-count");
        if (count) count.textContent = `${checked.length} selected`;
        document.getElementById("dept-sort")?.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    if (action === "brand-filter-clear") {
      const prefix = btn.dataset.prefix || "shop";
      document.querySelectorAll(`.${prefix}-brand-check`).forEach((input) => { input.checked = false; });
      const count = document.getElementById(`${prefix}-brand-selected-count`);
      if (count) count.textContent = "0 selected";
      if (prefix === "shop") {
        shopState.brandSelections = [];
        shopState.page = 1;
        render();
      } else {
        document.getElementById("dept-sort")?.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    if (action === "brand-directory-clear") {
      const input = document.getElementById("brand-directory-search");
      if (input) {
        input.value = "";
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }
    if (action === "brand-product-page") {
      const { path } = routeInfo();
      const sort = routeInfo().query.get("sort") || "popularity";
      go(`${path}?sort=${encodeURIComponent(sort)}&page=${encodeURIComponent(btn.dataset.page)}`);
    }
  });

  document.addEventListener("submit", e => {
    const form = e.target;
    if (form.id === "checkout-form")           { handleCheckout(e); }
    if (form.id === "coupon-form")             { submitCoupon(e); }
    if (form.matches("[data-form-kind]"))       { e.preventDefault(); if (form.reportValidity()) handleServiceForm(form); }
  });

  // Mobile hamburger
  document.getElementById("menu-toggle")?.addEventListener("click", e => {
    const nav  = document.getElementById("category-nav");
    const open = nav?.classList.toggle("mobile-open");
    e.currentTarget.setAttribute("aria-expanded", String(open));
    e.currentTarget.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  // All Departments button in nav
  document.addEventListener("click", e => {
    if (e.target.closest("#all-depts-btn")) {
      const isOpen = document.getElementById("mega-menu")?.classList.contains("is-open");
      if (isOpen) closeMegaMenu();
      else openMegaMenu();
      e.stopPropagation();
    }
  });

  document.getElementById("current-year").textContent = new Date().getFullYear();
  wireHeaderSearch();
  window.addEventListener("hashchange", render);

  // ─── Bootstrap — load products then render ────────────────────────────────
  (async () => {
    try {
      const res = await fetch(productsUrl);
      if (!res.ok) throw new Error(`products.json returned ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error("products.json must be an array.");
      products = data;
    } catch (err) {
      console.error("SinoMart: could not load product catalog.", err);
      main.innerHTML = `<div class="container page-shell"><div class="empty-state">
        <h1 class="page-title">The shop couldn't load.</h1>
        <p>Open this site through a local web server (not file://).<br>Run: <code>python -m http.server 8000</code> then visit <code>http://localhost:8000</code></p>
      </div></div>`;
      return;
    }
    // Preserve deep links on refresh; only open home when no route is present.
    if (!location.hash) location.hash = "#/";
    render();
  })();
})();
