const ICONS = {
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>',
  sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/></svg>',
  gamepad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>',
  layout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="3"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>',
  compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>',
  folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>',
};

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function hostFromUrl(raw) {
  try { return new URL(raw).host; } catch { return raw; }
}

let allApps = [];
let activeCategory = "Wszystkie";

function renderTiles() {
  const grid = document.getElementById("appsGrid");
  const query = (document.getElementById("searchInput")?.value || "").trim().toLowerCase();

  const visible = allApps.filter((app) => {
    if (app.status === "hidden") return false;
    if (activeCategory !== "Wszystkie" && (app.category || "Inne") !== activeCategory) return false;
    if (!query) return true;
    return `${app.name} ${app.subtitle} ${app.category} ${app.url}`.toLowerCase().includes(query);
  });

  grid.innerHTML = visible
    .map((app) => {
      const accent = ["champagne", "rose", "blue", "emerald", "violet", "slate"].includes(app.accent)
        ? app.accent
        : "champagne";
      const iconSvg = ICONS[app.icon] || ICONS.folder;
      const host = hostFromUrl(app.url);
      return `
      <a class="tile accent-${accent}" href="${esc(app.url)}">
        <div class="tile-top">
          <div class="tile-icon">${iconSvg}</div>
          <div class="tile-badges">
            ${app.category ? `<span class="badge">${esc(app.category)}</span>` : ""}
            ${app.protected ? `<span class="badge" title="Chronione logowaniem">${ICONS.lock} Prywatne</span>` : ""}
          </div>
        </div>
        <div class="tile-body">
          <h2 class="tile-title">${esc(app.name)}</h2>
          <p class="tile-sub">${esc(app.subtitle || "")}</p>
        </div>
        <div class="tile-foot">
          <span>${esc(host)}</span>
          <span class="tile-arrow" aria-hidden="true">${ICONS.arrow}</span>
        </div>
      </a>`;
    })
    .join("");

  const cnt = document.getElementById("appsCount");
  if (cnt) {
    const n = allApps.filter((a) => a.status !== "hidden").length;
    cnt.textContent = n === 1 ? "1 projekt" : n >= 2 && n <= 4 ? `${n} projekty` : `${n} projektów`;
  }
}

async function init() {
  try {
    const res = await fetch("apps.json?t=" + Date.now(), { cache: "no-store" });
    const data = await res.json();
    if (data.brand?.title) document.getElementById("brandTitle").textContent = data.brand.title;
    if (data.brand?.subtitle) document.getElementById("brandSubtitle").textContent = data.brand.subtitle;
    allApps = Array.isArray(data.apps) ? data.apps : [];

    const active = allApps.filter((a) => a.status !== "hidden");
    if (active.length >= 4) {
      const toolbar = document.getElementById("toolbar");
      const chips = document.getElementById("categoryChips");
      const cats = ["Wszystkie", ...new Set(active.map((a) => a.category || "Inne"))];
      toolbar.classList.remove("hidden");
      chips.innerHTML = cats
        .map((c) => `<button type="button" class="chip ${c === activeCategory ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`)
        .join("");
      chips.querySelectorAll("[data-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCategory = btn.getAttribute("data-cat");
          chips.querySelectorAll(".chip").forEach((b) => b.classList.toggle("active", b === btn));
          renderTiles();
        });
      });
      document.getElementById("searchInput").addEventListener("input", renderTiles);
    }
    renderTiles();
  } catch (e) {
    document.getElementById("appsGrid").innerHTML = `<p style="color:var(--muted)">Nie udało się wczytać listy projektów.</p>`;
  }
}

init();