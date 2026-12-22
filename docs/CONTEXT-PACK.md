# BOGALECCY.COM — CONTEXT PACK DLA AI (v1.0.0)

Ten plik to jedyna pigułka kontekstu na start prac nad dowolną częścią ekosystemu `bogaleccy.com`.
**Repozytorium centralne (Control Plane):** `https://github.com/tomaszbogalecki-ship-it/bogaleccy-hub` (`C:\Bogaleccy_Hub\Hub`).

## 1. Aktywna mapa ekosystemu (v1)
* **Hub:** `https://bogaleccy.com` (`C:\Bogaleccy_Hub\Hub`) — publiczny launcher statyczny (CF Workers Static Assets), źródło pakietu `brand/`, `docs/` i `scripts/` (prywatne dzięki `.assetsignore`).
* **BogFinanse:** `https://finanse.bogaleccy.com` (`C:\Bogaleccy_Hub\Finanse`) — prywatny Worker + D1 (`finanse-db`) + ECharts + Google Apps Script v2.1 (sync BNP Paribas co 2h). Udostępnia `GET /api/kindle/summary` przez Service Token.
* **BogKindle:** `https://panelkindle.bogaleccy.com/` (`C:\Bogaleccy_Hub\panel-kindle`) — prywatny Worker + D1 (`panel-kindle-db`) + React/esbuild (`dist/public`) + renderer rastrowy PNG `600×800` dla Kindle 10 (KOReader `trmnl.koplugin`). Pobiera Google iCal, pogodę (Chwaszczyno), `BogFinanse` i `gry.bogaleccy.com`.
* **Kraina Snów:** `https://gry.bogaleccy.com` — zewnętrzna aplikacja na Google Sites (punkty/nagrody dzieci), spięta z Kindle przez `x-kindle-bridge-key`.

## 2. Hierarchia źródeł prawdy (rozstrzyganie konfliktów)
1. **Prawo globalne (`docs/ARCHITECTURE.md`, `docs/DECISIONS.md`)** — nadrzędne nad wszystkim.
2. **Wygląd i ruch (`brand/BRAND.md`, `brand/MOTION.md`)** — pliki `bog-tokens.css`, `bog-theme-init.js`, `bog-motion.*` pochodzą wyłącznie z `Hub/brand/` (nigdy nie forkować lokalnie).
3. **Logika aplikacji (`docs/apps/<nazwa>.md`)** — pełna autonomia wewnątrz subdomeny, o ile nie łamie pkt 1 i 2.

## 3. Twarde zasady techniczne i bezpieczeństwa
* **1 subdomena = 1 repo GitHub**, brak duplikacji źródeł prawdy między bazami D1.
* **Prywatne subdomeny:** Cloudflare Access polityka `Only Tomasz i natka` + w `wrangler.jsonc` obowiązkowo `"workers_dev": false` i `"preview_urls": false`.
* **Autoryzacja M2M:** osobne Service Tokeny (`Service Auth`) + weryfikacja JWT w Workerze. Zero sekretów, prywatnych URL iCal i e-maili w repo/dokumentacji.
* **Środowisko użytkownika:** Windows + PowerShell. Wszystkie pliki zapisuj jako **UTF-8 bez BOM** (`New-Object System.Text.UTF8Encoding($false)`). Długie skrypty dziel na krótkie bloki ze średnikami `;`. Sekrety do `wrangler secret put` przekazuj przez schowek (`Get-Clipboard | npx wrangler secret put NAZWA`), NIGDY przez `Read-Host -AsSecureString`.

## 4. Twarde zasady UX, marki i ikon (szczegóły w `BRAND.md` i `MOTION.md`)
* **Styl WWW:** Apple Liquid Glass + Leśny Zen (`#F5F4F0` / `#111614`, sosna `#243B33` / `#A7C0B3`, róż `#C96F74` / `#F2A2A4`, bursztyn `#C89B7B` / `#E8C690`). Mobile-first iPhone PWA (`44×44 px`, `safe-area-inset`).
* **Motywy:** wyłącznie `Spokój` (`data-theme="calm"`) i `Pro` (`data-theme="pro"`), synchronizowane ciasteczkiem `bog_theme` na `.bogaleccy.com; Secure`. **ZAKAZ** automatycznego włączania `Pro` z `prefers-color-scheme: dark`.
* **Animacje:** wspólny silnik `BogMotion` (`bog-motion.css` + `bog-motion.js`), `BogMotion.mount(...)` na starcie `<body>`, `BogMotion.ready()` w `.finally()`.
* **Ikony:** w UI wektory `mouse-*.svg` inline; jako favikona WYŁĄCZNIE osobny, samodzielny `icon.svg` bez `var(...)` (z własnym `@media (prefers-color-scheme: dark)`); na iPhone pełny kwadrat `180×180` `apple-touch-icon.png` na `#F5F4F0`.
* **Wyjątek E-Ink:** widoki na czytnik Kindle są czarno-białe bez rozmyć, gradientów i animacji.

## 5. Gdzie szukać szczegółów przed kodowaniem
* Mapa systemu: `docs/ARCHITECTURE.md` · Rejestr decyzji: `docs/DECISIONS.md`
* Dokumentacje wdrożonych aplikacji: `docs/apps/hub.md`, `docs/apps/finanse.md`, `docs/apps/kindle.md`
* Synchronizacja marki i audyt wszystkich repo: `scripts/sync-brand.ps1`, `scripts/audit-ecosystem.ps1`
