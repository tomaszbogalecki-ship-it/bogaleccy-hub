# BOGALECCY.COM — REJESTR DECYZJI ARCHITEKTONICZNYCH (ADR, v1)

Zapis kluczowych rozstrzygnięć z etapu v1, aby przyszłe czaty AI nie podważały i nie wywracały sprawdzonych decyzji bez świadomego powodu.

---

### ADR-001: Otwarty Hub (`bogaleccy.com`) i uwierzytelnianie per subdomena
* **Decyzja:** Główna domena `bogaleccy.com` jest publiczna; ochrona Cloudflare Access działa dopiero na prywatnych subdomenach (`finanse`, `panelkindle`) za pomocą współdzielonej polityki `Only Tomasz i natka`.
* **Powód:** Możliwość pokazywania Huba i przyszłych publicznych aplikacji (`BogCytaty`, `BogDzieci`) znajomym bez ujawniania danych rodzinnych, przy jednoczesnym SSO na chronionych subdomenach.
* **Konsekwencja:** Hub nigdy nie może pobierać ani renderować danych prywatnych; strefy prywatne oznacza szklaną kłódką (`access: "private"` w `apps.json`).

### ADR-002: Jedna subdomena = jedno repozytorium + `bogaleccy-hub` jako Control Plane
* **Decyzja:** Każda subdomena ma własne repozytorium GitHub i własnego Workera, ale definicje marki (`brand/`), dokumentacja (`docs/`) i skrypty utrzymaniowe (`scripts/`) mają jedno źródło prawdy w `bogaleccy-hub`.
* **Powód:** Izolacja awarii i niezależne cykle wydań (np. Vanilla SPA w `BogFinanse` vs React/esbuild w `BogKindle`) przy zachowaniu jednego wyglądu i kontekstu dla wielu czatów AI.
* **Konsekwencja:** Plików w `public/brand/` podaplikacji nie edytuje się ręcznie — zawsze propaguje się je z `Hub/brand/` przez `scripts/sync-brand.ps1`.

### ADR-003: Blokada `workers_dev` i `preview_urls` + bezpieczne podawanie sekretów w PowerShell
* **Decyzja:** Wszystkie prywatne Workery mają `"workers_dev": false` i `"preview_urls": false` w `wrangler.jsonc`. Sekrety trafiają do Cloudflare wyłącznie przez `Get-Clipboard | npx wrangler secret put NAZWA`.
* **Powód:** Domyślne adresy `*.workers.dev` omijają Cloudflare Access przypięty do własnej domeny. Ponadto w środowisku PowerShell `Read-Host -AsSecureString` obcinało wklejany ciąg do 1 znaku.
* **Konsekwencja:** `scripts/audit-ecosystem.ps1` traktuje brak obu flag jako błąd krytyczny.

### ADR-004: Tryby wyłącznie `Spokój` / `Pro` bez automatycznego trybu ciemnego
* **Decyzja:** Przełącznik w całym ekosystemie nazywa się `Spokój` (`data-theme="calm"`) / `Pro` (`data-theme="pro"`), synchronizuje się ciasteczkiem `bog_theme` na `.bogaleccy.com; Secure`, a `bog-theme-init.js` ignoruje `prefers-color-scheme: dark`.
* **Powód:** `Spokój` i `Pro` to tryby funkcyjno-mentalne (wyciszony widok codzienny vs tryb analityczny/diagnostyczny), a nie tylko jasna/ciemna skórka.
* **Konsekwencja:** Nowe aplikacje nie mogą dodawać własnych media queries przełączających stronę w tryb ciemny ani własnych kluczy `localStorage` bez wywołania `window.setBogTheme(...)`.

### ADR-005: Rozdzielenie wektorów UI inline, samodzielnych `icon.svg` i ikon iOS `180×180`
* **Decyzja:** W UI używamy `brand/assets/mouse-*.svg` wstrzykiwanych inline (sterowanych przez `var(--brand-pine)`), natomiast favikony to osobne, samodzielne pliki `icon.svg` z twardymi kolorami HEX i `@media (prefers-color-scheme: dark)`. Dla iOS każda aplikacja dostaje pełny kwadrat `180×180` `apple-touch-icon.png` na tle `#F5F4F0`.
* **Powód:** Przeglądarki nie dziedziczą zmiennych CSS wewnątrz `<link rel="icon">`, a iOS wypełnia przezroczyste PNG czernią.
* **Konsekwencja:** Każda nowa aplikacja wymaga wygenerowania obu plików przed oddaniem do produkcji.

### ADR-006: Jedno źródło prawdy per domena danych i uproszczona polityka Access w v1
* **Decyzja:** `BogKindle` nie kopiuje baz `BogFinanse` ani `gry.bogaleccy.com` — odpytuje je przez API. W v1 `finanse.bogaleccy.com` używa jednej aplikacji Cloudflare Access (`Allow` + `Service Auth`) zamiast osobnej aplikacji `Kindle Finance`.
* **Powód:** Brak rozbieżności stanów między bazami oraz minimalna liczba reguł Zero Trust na etapie v1.
* **Konsekwencja:** W v2 należy dodać w kodzie Workera `BogFinanse` granulację uprawnień read-only dla Service Tokena `panel-kindle` (tylko `GET /api/kindle/summary`).

### ADR-007: Ścisła separacja warstwy WWW (Liquid Glass) i warstwy E-Ink (raster PNG)
* **Decyzja:** Czytnik Kindle 10 (KOReader `trmnl.koplugin`) nigdy nie ładuje strony WWW — pobiera statyczny raster PNG `600×800` i metadane dotykowe z `/device/api/*`, autoryzowane przez osobną aplikację Access `Kindle Device` (`Service Auth`) + nagłówek `x-dom-device-key`.
* **Powód:** Ograniczenia przeglądarki e-ink, brak obsługi sesji OTP, wysoka czytelność czerni/bieli i stabilność lokalnego zegara w KOReaderze.
* **Konsekwencja:** Zmiany w `brand/` dotyczą wyłącznie panelu zarządzania (`/`, `/finance`) i nie mogą wpływać na renderer `lib/screen.ts`.

### ADR-008: Blokada publikacji `docs/` i `scripts/` w Hubie przez `.assetsignore`
* **Decyzja:** Centralna dokumentacja (`docs/`) i skrypty (`scripts/`) mieszkają w repo `bogaleccy-hub`, ale są jawnie wykluczone w `.assetsignore` razem z `brand/*.md` i surowymi obrazami `brand/assets/*.png|jpg`.
* **Powód:** `Hub` serwuje statyki z katalogu głównego repo — bez `.assetsignore` dokumentacja architektury i nazwy zmiennych stałyby się publicznie dostępne w internecie.
* **Konsekwencja:** `scripts/audit-ecosystem.ps1` weryfikuje na produkcji HTTP `404` dla `/docs/ARCHITECTURE.md`, `/scripts/sync-brand.ps1` i `/brand/BRAND.md`.
