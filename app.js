(function () {
  const THEME_KEY = "bog_hub_theme_v1";
  let hubData = null;
  let focusedCategory = null;
  let resizeTimer = null;

  const BOG_FINANSE_SVG = `
    <svg class="node-custom-svg" viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="bf-node-grad" x1="12" y1="88" x2="88" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" class="stop-rose" />
          <stop offset="100%" class="stop-champ" />
        </linearGradient>
        <linearGradient id="bf-coin-grad" x1="40" y1="45" x2="60" y2="65" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F2D399" />
          <stop offset="100%" class="stop-champ" />
        </linearGradient>
      </defs>
      <path d="M 41 85 A 37 37 0 1 1 56 86.5" stroke="url(#bf-node-grad)" stroke-width="6.5" stroke-linecap="round" />
      <path d="M 31 50 L 50 34 L 59 41.5 L 59 36.5 L 64.5 36.5 L 64.5 46 L 69 50 M 36 47.5 V 66 A 3 3 0 0 0 39 69 H 61 A 3 3 0 0 0 64 66 V 47.5" stroke="url(#bf-node-grad)" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="50" cy="56" r="7.5" fill="url(#bf-coin-grad)" />
      <path d="M 50 59.2 C 50 59.2 46.2 56.8 46.2 54.6 A 2 2 0 0 1 50 53.7 A 2 2 0 0 1 53.8 54.6 C 53.8 56.8 50 59.2 50 59.2 Z" fill="#FFFFFF" opacity="0.94" />
      <path d="M 62 31.5 C 62 31.5 58.5 29.2 58.5 27.2 A 1.9 1.9 0 0 1 62 26.3 A 1.9 1.9 0 0 1 65.5 27.2 C 65.5 29.2 62 31.5 62 31.5 Z" fill="url(#bf-node-grad)" />
    </svg>
  `;

  const CORE_ENSO_SVG = `
    <svg class="core-svg" viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="core-enso-g" x1="12" y1="88" x2="88" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" class="stop-rose" />
          <stop offset="100%" class="stop-champ" />
        </linearGradient>
        <linearGradient id="core-dot-g" x1="36" y1="36" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F2D399" />
          <stop offset="100%" class="stop-champ" />
        </linearGradient>
      </defs>
      <path d="M 41 85 A 37 37 0 1 1 56 86.5" stroke="url(#core-enso-g)" stroke-width="7" stroke-linecap="round" />
      <circle cx="50" cy="50" r="14" stroke="url(#core-enso-g)" stroke-width="4" opacity="0.48" />
      <circle cx="50" cy="50" r="6" fill="url(#core-dot-g)" />
    </svg>
  `;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatBogName(name) {
    const raw = String(name || "");
    if (/^Bog(?=[A-ZŁŚŻŹĆŃÓ])/.test(raw)) {
      return `<span class="bog-accent">Bog</span>${esc(raw.slice(3))}`;
    }
    return esc(raw);
  }

  function cleanHost(url) {
    try {
      return new URL(url).host;
    } catch {
      return "";
    }
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add("hidden"), 2400);
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  /* --- MOTYW JASNY / CIEMNY --- */
  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.body.classList.toggle("theme-dark", isDark);
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    document.getElementById("themeLightBtn")?.classList.toggle("active", !isDark);
    document.getElementById("themeDarkBtn")?.classList.toggle("active", isDark);
    const meta = document.getElementById("themeColorMeta");
    if (meta) meta.setAttribute("content", isDark ? "#09090B" : "#F7F6F9");
  }

  function initTheme() {
    const isDark = document.body.classList.contains("theme-dark");
    document.getElementById("themeLightBtn")?.classList.toggle("active", !isDark);
    document.getElementById("themeDarkBtn")?.classList.toggle("active", isDark);
    document.getElementById("themeLightBtn")?.addEventListener("click", () => applyTheme("light"));
    document.getElementById("themeDarkBtn")?.addEventListener("click", () => applyTheme("dark"));
  }

  /* --- NORMALIZACJA KATEGORII (obsługuje też dowolne nowe kategorie z apps.json) --- */
  function resolveCategories(data) {
    const defined = Array.isArray(data.categories) ? data.categories.map((c) => ({ ...c })) : [];
    const seen = new Set(defined.map((c) => c.id));
    const accents = ["champagne", "rose", "blue"];

    (data.apps || []).forEach((app) => {
      const catId = app.category || "Inne";
      if (!seen.has(catId)) {
        seen.add(catId);
        defined.push({
          id: catId,
          label: catId,
          accent: app.accent || accents[defined.length % accents.length],
          description: ""
        });
      }
    });
    return defined;
  }

  /* --- PŁYWAJĄCA DOLNA PIGUŁKA --- */
  function setDockDefault() {
    if (!hubData) return;
    const apps = hubData.apps || [];
    const activeCount = apps.filter((a) => a.status === "active").length;
    const plannedCount = apps.length - activeCount;
    const textEl = document.getElementById("dockText");
    const metaEl = document.getElementById("dockMeta");
    if (textEl) {
      textEl.innerHTML = `<strong>${esc(hubData.brand?.domain || "bogaleccy.com")}</strong> · ${esc(hubData.brand?.subtitle || "Rodzinny ekosystem aplikacji")}`;
    }
    if (metaEl) {
      metaEl.textContent = plannedCount > 0 ? `${activeCount} aktywna · ${plannedCount} w planach` : `${activeCount} aktywnych`;
    }
  }

  function setDockApp(app) {
    const textEl = document.getElementById("dockText");
    const metaEl = document.getElementById("dockMeta");
    if (!textEl || !metaEl) return;
    const host = cleanHost(app.url);
    textEl.innerHTML = `<strong>${esc(app.name)}</strong> — ${esc(app.subtitle || "")}`;
    metaEl.textContent = app.status === "active" ? (host ? `${host} ↗` : "Otwórz ↗") : "W planach";
  }

  function setDockCategory(cat) {
    const textEl = document.getElementById("dockText");
    const metaEl = document.getElementById("dockMeta");
    if (!textEl || !metaEl) return;
    textEl.innerHTML = `Kategoria <strong>${esc(cat.label)}</strong>${cat.description ? " — " + esc(cat.description) : ""}`;
    metaEl.textContent = focusedCategory === cat.id ? "Kliknij ponownie, aby pokazać wszystkie" : "Filtruj krąg";
  }

  /* --- PODŚWIETLENIE I FILTR KATEGORII --- */
  function updateFocusStyles(hoverCatId) {
    const activeCat = hoverCatId || focusedCategory;
    document.querySelectorAll(".orbit-ring").forEach((ring) => {
      const cid = ring.dataset.catId;
      ring.classList.toggle("is-highlighted", Boolean(activeCat && cid === activeCat));
      ring.classList.toggle("is-dimmed", Boolean(focusedCategory && cid !== focusedCategory && cid !== hoverCatId));
    });
    document.querySelectorAll(".orbit-stage .app-node").forEach((node) => {
      const cid = node.dataset.catId;
      node.classList.toggle("is-dimmed", Boolean(focusedCategory && cid !== focusedCategory && cid !== hoverCatId));
    });
    document.querySelectorAll(".cat-pill").forEach((pill) => {
      const pid = pill.dataset.catId;
      pill.classList.toggle("active", focusedCategory ? pid === focusedCategory : pid === "__all__");
    });
  }

  function toggleCategoryFocus(catId) {
    focusedCategory = focusedCategory === catId ? null : catId;
    updateFocusStyles(null);
    if (focusedCategory) {
      const cat = resolveCategories(hubData).find((c) => c.id === focusedCategory);
      if (cat) setDockCategory(cat);
    } else {
      setDockDefault();
    }
  }

  /* --- ROZKŁAD KĄTOWY KÓŁEK NA KRĘGU (omija etykietę na godzinie 12:00) --- */
  function computeAnglesDeg(count, ringIdx) {
    if (count <= 0) return [];
    if (count === 1) {
      const singleSlots = [-152, 152, 28, -28];
      return [singleSlots[ringIdx % singleSlots.length]];
    }
    if (count === 2) {
      return ringIdx % 2 === 0 ? [-152, 28] : [-28, 152];
    }
    if (count === 3) {
      return ringIdx % 2 === 0 ? [-152, -28, 90] : [-158, 22, 145];
    }
    // 4+ aplikacji: równomiernie po łuku 268° z pominięciem strefy 12:00 (-124° .. -56°)
    const start = -44;
    const end = 224;
    const step = (end - start) / (count - 1);
    return Array.from({ length: count }, (_, idx) => start + idx * step);
  }

  function createAppNodeEl(app) {
    const isActive = app.status === "active" && Boolean(app.url);
    const el = document.createElement(isActive ? "a" : "button");
    el.className = `app-node ${isActive ? "is-active" : "is-planned"} accent-${app.accent || "champagne"}`;
    el.dataset.catId = app.category || "Inne";

    if (isActive) {
      el.href = app.url;
      el.rel = "noopener";
    } else {
      el.type = "button";
      el.addEventListener("click", () => {
        setDockApp(app);
        showToast(`${app.name} — w przygotowaniu`);
      });
    }

    const iconHtml =
      app.icon === "bog-finanse"
        ? BOG_FINANSE_SVG
        : `<i data-lucide="${esc(app.icon || "circle-dot")}" class="node-ico"></i>`;

    const shieldHtml =
      isActive && app.protected
        ? `<span class="node-shield" title="Chronione przez Cloudflare Access"><i data-lucide="shield-check"></i></span>`
        : "";

    el.innerHTML = `
      <span class="node-circle">
        ${iconHtml}
        ${shieldHtml}
      </span>
      <span class="node-label">
        <span class="node-name">${formatBogName(app.name)}</span>
        ${isActive ? "" : '<span class="node-tag">w planach</span>'}
      </span>
    `;

    el.addEventListener("mouseenter", () => {
      updateFocusStyles(app.category);
      setDockApp(app);
    });
    el.addEventListener("mouseleave", () => {
      updateFocusStyles(null);
      setDockDefault();
    });
    el.addEventListener("focus", () => {
      updateFocusStyles(app.category);
      setDockApp(app);
    });
    el.addEventListener("blur", () => {
      updateFocusStyles(null);
      setDockDefault();
    });

    return el;
  }

  /* --- RENDER DESKTOP (KONCENTRYCZNE KRĘGI) --- */
  function renderOrbitDesktop() {
    const stage = document.getElementById("orbitStage");
    if (!stage || !hubData) return;

    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (w < 100 || h < 100) return;

    stage.innerHTML = "";
    const categories = resolveCategories(hubData);
    const apps = hubData.apps || [];
    const ringCount = Math.max(1, categories.length);

    const cx = w / 2;
    const cy = h / 2;
    const maxDiameter = Math.min(w * 0.94, h * 0.96, 700);
    const maxRadius = maxDiameter / 2;
    const coreRadius = Math.max(52, Math.min(60, maxRadius * 0.175));
    const bandWidth = (maxRadius - coreRadius) / ringCount;

    // 1. Pierścienie od zewnętrznego do wewnętrznego (poprawne nakładanie z-index)
    for (let i = ringCount - 1; i >= 0; i--) {
      const cat = categories[i];
      const outerR = coreRadius + (i + 1) * bandWidth;
      const ring = document.createElement("div");
      ring.className = `orbit-ring accent-${cat.accent || "champagne"}`;
      ring.dataset.catId = cat.id;
      ring.dataset.ringIdx = String(Math.min(i, 2));
      ring.style.width = `${Math.round(outerR * 2)}px`;
      ring.style.height = `${Math.round(outerR * 2)}px`;
      ring.style.zIndex = String(10 + (ringCount - i));

      const lbl = document.createElement("button");
      lbl.type = "button";
      lbl.className = "ring-label";
      lbl.textContent = cat.label;
      lbl.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleCategoryFocus(cat.id);
      });
      lbl.addEventListener("mouseenter", () => {
        updateFocusStyles(cat.id);
        setDockCategory(cat);
      });
      lbl.addEventListener("mouseleave", () => {
        updateFocusStyles(null);
        if (!focusedCategory) setDockDefault();
      });

      ring.appendChild(lbl);
      stage.appendChild(ring);
    }

    // 2. Centralny rdzeń Bog
    const core = document.createElement("button");
    core.type = "button";
    core.className = "orbit-core";
    core.style.width = `${Math.round(coreRadius * 2)}px`;
    core.style.height = `${Math.round(coreRadius * 2)}px`;
    core.title = "Pokaż wszystkie kategorie";
    core.innerHTML = `
      ${CORE_ENSO_SVG}
      <span class="core-name"><span class="bog-accent">${esc(hubData.brand?.prefix || "Bog")}</span></span>
      <span class="core-sub">ekosystem</span>
    `;
    core.addEventListener("click", () => {
      focusedCategory = null;
      updateFocusStyles(null);
      setDockDefault();
    });
    stage.appendChild(core);

    // 3. Okrągłe węzły aplikacji rozłożone po środku każdego pierścienia
    categories.forEach((cat, i) => {
      const catApps = apps.filter((a) => (a.category || "Inne") === cat.id);
      const midR = coreRadius + (i + 0.52) * bandWidth;
      const angles = computeAnglesDeg(catApps.length, i);

      catApps.forEach((app, idx) => {
        const rad = (angles[idx] * Math.PI) / 180;
        const x = cx + midR * Math.cos(rad);
        const y = cy + midR * Math.sin(rad);
        const node = createAppNodeEl(app);
        node.style.left = `${Math.round(x)}px`;
        node.style.top = `${Math.round(y)}px`;
        stage.appendChild(node);
      });
    });

    updateFocusStyles(null);
    refreshIcons();
  }

  /* --- RENDER MOBILE (<720px) --- */
  function renderMobile() {
    const box = document.getElementById("mobileRings");
    if (!box || !hubData) return;
    box.innerHTML = "";

    const hero = document.createElement("div");
    hero.className = "m-hero";
    hero.innerHTML = `
      <div class="m-core">${CORE_ENSO_SVG}</div>
      <div class="brand-wordmark"><span class="bog-accent">${esc(hubData.brand?.prefix || "Bog")}</span></div>
      <p class="m-hero-sub">${esc(hubData.brand?.subtitle || "Rodzinny ekosystem aplikacji")}</p>
    `;
    box.appendChild(hero);

    const categories = resolveCategories(hubData);
    const apps = hubData.apps || [];

    categories.forEach((cat) => {
      const catApps = apps.filter((a) => (a.category || "Inne") === cat.id);
      const card = document.createElement("article");
      card.className = `m-ring-card accent-${cat.accent || "champagne"}`;
      card.innerHTML = `
        <div class="m-ring-head">
          <span class="m-ring-title">${esc(cat.label)}</span>
          <span class="m-ring-desc">${esc(cat.description || "")}</span>
        </div>
        <div class="m-nodes-grid"></div>
      `;
      const grid = card.querySelector(".m-nodes-grid");
      catApps.forEach((app) => grid.appendChild(createAppNodeEl(app)));
      box.appendChild(card);
    });

    refreshIcons();
  }

  /* --- PIGUŁKI KATEGORII W NAGŁÓWKU --- */
  function renderCategoryPills() {
    const nav = document.getElementById("categoryPills");
    if (!nav || !hubData) return;
    const categories = resolveCategories(hubData);

    nav.innerHTML =
      `<button type="button" class="cat-pill active" data-cat-id="__all__">Wszystkie</button>` +
      categories.map((c) => `<button type="button" class="cat-pill" data-cat-id="${esc(c.id)}">${esc(c.label)}</button>`).join("");

    nav.querySelectorAll(".cat-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.catId;
        if (cid === "__all__") {
          focusedCategory = null;
          updateFocusStyles(null);
          setDockDefault();
        } else {
          toggleCategoryFocus(cid);
        }
      });
    });
  }

  async function init() {
    initTheme();
    document.getElementById("resetFocusBtn")?.addEventListener("click", () => {
      focusedCategory = null;
      updateFocusStyles(null);
      setDockDefault();
    });

    try {
      const res = await fetch("apps.json?v=20", { cache: "no-store" });
      if (!res.ok) throw new Error("Nie udało się wczytać apps.json");
      hubData = await res.json();

      const wm = document.getElementById("brandWordmark");
      const dom = document.getElementById("brandDomain");
      if (wm) wm.innerHTML = `<span class="bog-accent">${esc(hubData.brand?.prefix || "Bog")}</span>`;
      if (dom) dom.textContent = hubData.brand?.domain || "bogaleccy.com";

      renderCategoryPills();
      renderOrbitDesktop();
      renderMobile();
      setDockDefault();

      window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(renderOrbitDesktop, 90);
      });
    } catch (err) {
      const textEl = document.getElementById("dockText");
      if (textEl) textEl.textContent = err.message || "Błąd ładowania konfiguracji";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();