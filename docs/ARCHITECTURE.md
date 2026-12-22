# BOGALECCY.COM — ARCHITEKTURA EKOSYSTEMU (v1.0.0)

**Data zamrożenia v1:** 2026-12-21  
**Centralne repozytorium (Control Plane):** `https://github.com/tomaszbogalecki-ship-it/bogaleccy-hub` (`C:\Bogaleccy_Hub\Hub`)

---

## 1. Mapa domeny i komponentów v1

| Subdomena / Aplikacja | Rola | Hosting / Baza | Dostęp | Repo lokalne |
| :--- | :--- | :--- | :--- | :--- |
| `bogaleccy.com` (**Hub**) | Publiczny launcher ekosystemu + źródło pakietu `brand/` | Cloudflare Workers Static Assets | `public` | `C:\Bogaleccy_Hub\Hub` |
| `finanse.bogaleccy.com` (**BogFinanse**) | Domowy rytm wydatków (Model A), przepływy, cele, kredyty | CF Worker + D1 (`finanse-db`) + Assets + GAS `v2.1` | `private` | `C:\Bogaleccy_Hub\Finanse` |
| `panelkindle.bogaleccy.com` (**BogKindle**) | Panel domowy WWW + renderer E-Ink `600×800` dla Kindle 10 | CF Worker + D1 (`panel-kindle-db`) + Assets (`dist/public`) | `private` *(wyjątek: `/cytat`)* | `C:\Bogaleccy_Hub\panel-kindle` |
| `gry.bogaleccy.com` (**Kraina Snów**) | Punkty, aktywności i nagrody dzieci (integracja z Kindle) | Google Sites (zewnętrzny hosting + API `/api/kindle`) | Most API (`KINDLE_BRIDGE_KEY`) | Poza Cloudflare (v1) |

*(Planowane w `Hub/apps.json`: `BogCytaty` [public, czeka na URL], `BogDom`, `BogZdjęcia`, `BogDzieci`, `BogWarsztat`.)*

---

## 2. Diagram przepływu danych (v1)

```mermaid
flowchart LR
    subgraph EXT["Źródła zewnętrzne"]
        BNP["BNP Paribas (Gmail: finanse-bnp)"]
        GCAL["Wspólny Google Calendar (prywatny iCal)"]
        MET["Open-Meteo / MET Norway"]
    end

    subgraph AUTO["Automatyzacja / Zewnętrzne"]
        GAS["Google Apps Script v2.1 (co 2h / heartbeat 6h)"]
        GRY["gry.bogaleccy.com (Kraina Snów / Sites)"]
    end

    subgraph CF["Cloudflare Workers + Zero Trust (*.bogaleccy.com)"]
        HUB["bogaleccy.com (Hub — public)"]
        FIN["finanse.bogaleccy.com (Worker + D1 finanse-db)"]
        KND["panelkindle.bogaleccy.com (Worker + D1 panel-kindle-db)"]
    end

    subgraph CLI["Klienci"]
        USR["Telefon / Desktop (Rodzina 2+2)"]
        EINK["Kindle 10 (KOReader trmnl.koplugin)"]
    end

    BNP --> GAS -->|"Service Token: POST /api/import/bnp"| FIN
    FIN -->|"Service Token: GET /api/kindle/summary"| KND
    GCAL -->|"HTTPS iCal (cache 10 min)"| KND
    MET -->|"API pogody (cache 15 min)"| KND
    GRY <-->|"x-kindle-bridge-key: /api/kindle"| KND

    USR --> HUB
    USR <-->|"CF Access (Only Tomasz i natka)"| FIN
    USR <-->|"CF Access (Only Tomasz i natka)"| KND
    EINK <-->|"CF Service Token + x-dom-device-key"| KND
```

---

## 3. Zasady architektoniczne i własność danych

1. **Jedno repozytorium na subdomenę:** awaria lub refaktor jednej aplikacji nigdy nie blokuje pozostałych.
2. **Jedno źródło prawdy na domenę danych (brak duplikacji baz):**
   * Transakcje i model rytmu finansów → wyłącznie `finanse-db` (`BogFinanse`).
   * Konfiguracja panelu, cache kalendarza/pogody, cytaty → wyłącznie `panel-kindle-db` (`BogKindle`).
   * Punkty, aktywności i nagrody dzieci → wyłącznie `gry.bogaleccy.com`.
   * Definicja kafelków i linków ekosystemu → wyłącznie `Hub/apps.json`.
3. **Warstwa WWW vs E-Ink:** interfejsy WWW w całym ekosystemie korzystają z `brand/` (Liquid Glass, `Spokój`/`Pro`, `BogMotion`). Endpointy generujące ekran dla Kindle'a są w 100% odseparowane (czysty raster PNG, czerń/biel, zero animacji).
4. **Control Plane w `Hub`:** `brand/`, `docs/` i `scripts/` są edytowane w `Hub`, a zmiany w `brand/` propagowane w dół przez `scripts/sync-brand.ps1`. Katalogi `docs/` i `scripts/` są wykluczone z publikacji Cloudflare przez `.assetsignore`.

---

## 4. Model bezpieczeństwa (Cloudflare Zero Trust)

* **Otwarty Hub:** `bogaleccy.com` jest publiczny i nigdy nie pobiera ani nie wyświetla danych prywatnych. Kafelki mają pole `access: "private"` (szklana kłódka) lub `access: "public"` (szałwiowa kropka).
* **Prywatne subdomeny:** chronione polityką Cloudflare Access **`Only Tomasz i natka`** (wspólna sesja domenowa zespołu — jedno logowanie odblokowuje wszystkie chronione subdomeny).
* **Twarda blokada tylnych drzwi Workera:** każda prywatna aplikacja MUSI mieć w `wrangler.jsonc`:
  * `"workers_dev": false`
  * `"preview_urls": false`
* **Komunikacja M2M (maszyna–maszyna):** wyłącznie osobne **Service Tokeny** (`CF-Access-Client-Id`, `CF-Access-Client-Secret`) przypięte polityką `Service Auth` + weryfikacja JWT (`TEAM_DOMAIN`, `POLICY_AUD`) po stronie Workera. Token czytnika Kindle jest oddzielny od tokena finansowego.
* **Sekrety:** nigdy w Git; wyłącznie `wrangler secret put`. W PowerShellu przekazywać ze schowka (`Get-Clipboard | npx wrangler secret put NAZWA`), nigdy przez `Read-Host -AsSecureString`.

---

## 5. Procedura dodania nowej subdomeny (`Bog*`)

1. Utwórz nowe repozytorium w `C:\Bogaleccy_Hub\<Nazwa>` i uruchom uniwersalny prompt z `brand/PROMPTS.md` (wczytując `docs/CONTEXT-PACK.md`, `brand/BRAND.md`, `brand/MOTION.md`).
2. Skopiuj pakiet `brand/` przez `scripts/sync-brand.ps1` (po dopisaniu ścieżki nowego repo do listy w skrypcie).
3. Dla UI WWW: podepnij `bog-theme-init.js` (synchronicznie w `<head>`), `bog-tokens.css`, `bog-motion.css`, `bog-motion.js`, samodzielny `icon.svg` (bez `var(...)`) oraz `apple-touch-icon.png` (`180×180`, tło `#F5F4F0`).
4. Dla subdomeny prywatnej: podepnij aplikację Self-hosted w Cloudflare Access pod `Only Tomasz i natka`, ustaw `workers_dev: false` i `preview_urls: false`, zapisz sekrety przez `wrangler secret put`.
5. Dopisz aplikację do `Hub/apps.json`, dodaj `docs/apps/<nazwa>.md` (układ 7 sekcji), uruchom `scripts/audit-ecosystem.ps1` i wypchnij zmiany.
