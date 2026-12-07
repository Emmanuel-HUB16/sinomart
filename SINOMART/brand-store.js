(() => {
  "use strict";

  const SECTION_LABELS = {
    gaming: "Gaming",
    home: "Home",
    electronics: "Electronics",
    fashion: "Fashion",
    "home-kitchen": "Home & Kitchen",
    beauty: "Beauty",
    deals: "Today's Deals",
    kids: "Kids"
  };

  const cache = new Map();
  let manifestPromise = null;

  async function getManifest() {
    if (manifestPromise) return manifestPromise;
    manifestPromise = fetch("data/brands/index.json", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load brand manifest (${response.status}).`);
        return response.json();
      })
      .catch((error) => {
        manifestPromise = null;
        throw error;
      });
    return manifestPromise;
  }

  async function loadSection(section) {
    if (!SECTION_LABELS[section]) return [];
    if (cache.has(section)) return cache.get(section);
    const manifest = await getManifest();
    const chunks = manifest[section] || [];
    const records = await Promise.all(chunks.map((chunk) =>
      fetch(`data/brands/${encodeURIComponent(chunk)}`, { cache: "force-cache" })
        .then((response) => {
          if (!response.ok) throw new Error(`Could not load brand chunk ${chunk}.`);
          return response.json();
        })
    ));
    const map = new Map();
    for (const record of records.flat()) {
      if (!record || !record.id || !record.name) continue;
      map.set(record.id, record);
    }
    const brands = [...map.values()].sort((a, b) =>
      (b.popularity || 0) - (a.popularity || 0) || a.name.localeCompare(b.name)
    );
    cache.set(section, brands);
    return brands;
  }

  function searchBrands(brands, term) {
    const query = String(term || "").trim().toLowerCase();
    if (!query) return brands;
    return brands.filter((brand) =>
      brand.name.toLowerCase().includes(query) ||
      (brand.country || "").toLowerCase().includes(query)
    );
  }

  function normalizeSection(section) {
    const aliases = {
      "beauty-health": "beauty",
      "toys-kids": "kids",
      "sports-outdoors": "home",
      "office-stationery": "home"
    };
    return aliases[section] || section;
  }

  window.SINOMART_BRANDS = {
    SECTION_LABELS,
    loadSection,
    searchBrands,
    normalizeSection
  };
})();
