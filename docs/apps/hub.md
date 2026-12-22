# Bogaleccy Hub (`bogaleccy.com`)

## 1. Rola i metryka aplikacji

| Pole | Wartość |
| :--- | :--- |
| **Aplikacja** | `Bogaleccy Hub` — rodzinna polana aplikacji (publiczny launcher + Control Plane ekosystemu) |
| **URL produkcyjny** | `https://bogaleccy.com` |
| **Repozytorium GitHub** | `https://github.com/tomaszbogalecki-ship-it/bogaleccy-hub` |
| **Repozytorium lokalne** | `C:\Bogaleccy_Hub\Hub` |
| **Poziom dostępu** | `public` (zero wrażliwych danych; prywatne foldery wykluczone przez `.assetsignore`) |
| **Polityka Cloudflare Access** | Brak (celowo otwarty portal wejściowy) |
| **Status** | `v1.0.0` (produkcyjny, Design System `v1.2`, Motion Engine `v1.1`) |

Hub pełni podwójną funkcję: na produkcji jest lekkim, publicznym katalogiem aplikacji rodzinnych z czytelnym podziałem stref, a w repozytorium GitHub stanowi centralne źródło prawdy (`brand/`, `docs/`, `scripts/`) dla wszystkich subdomen i czatów AI.

---

## 2. Stos technologiczny i architektura

* **Hosting:** Cloudflare Workers Static Assets (serwowany bezpośrednio z katalogu głównego repo z filtrowaniem `.assetsignore`).
* **Frontend:** Czysty Vanilla HTML/CSS/ES5+ bez kroku budowania i zewnętrznych frameworków (jedyny zewnętrzny zasób to font kursywy `Newsreader` dla cytatu dnia).
* **Grafika:** Dynamicznie generowane koncentryczne kręgi SVG (desktop `≥ 960 px`) oraz płynne łuki mobilne (`< 960 px`), 9 wektorów myszy wstrzykiwanych inline (`fetch` + cache w pamięci).

```text
C:\Bogaleccy_Hub\Hub\
├── index.html                 # Struktura Huba + synchroniczne bog-theme-init.js i BogMotion.mount
├── styles.css                 # Układ koncentryczny (desktop), łuki (mobile), kłódki dostępu, animacje kręgów
├── app.js                     # Render biegunowy SVG, paginacja > 3, swipe, interaktywny medalion
├── apps.json                  # Deklaratywna konfiguracja kręgów, aplikacji, statusów i pola access
├── icon.svg                   # Samodzielna favikona (adaptacyjna light/dark)
├── apple-touch-icon.png       # Ikona iOS 180×180 na tle #F5F4F0
├── manifest.webmanifest       # Konfiguracja PWA
├── .assetsignore              # Blokada publikacji docs/, scripts/, brand/*.md i surowych PNG/JPG
├── brand/                     # Wspólny Design System i Motion System (źródło dla subdomen)
│   ├── bog-tokens.css         # Tokeny kolorów, szkła, kręgów i typografii
│   ├── bog-theme-init.js      # Synchronizacja trybu Spokój/Pro na .bogaleccy.com
│   ├── bog-motion.css / .js   # Silnik animacji wejścia v1.1 (8 presetów)
│   ├── BRAND.md / MOTION.md / PROMPTS.md   # Prywatna dokumentacja marki (blokowana w .assetsignore)
│   └── assets/                # 9 produkcyjnych mouse-*.svg + prywatne źródła PNG/JPG
├── docs/                      # Centralna dokumentacja architektury v1 (blokowana w .assetsignore)
└── scripts/                   # Skrypty sync-brand.ps1 i audit-ecosystem.ps1 (blokowane w .assetsignore)
```

---

## 3. Model danych i integracje

* **`apps.json`:** jedyne źródło konfiguracji Huba. Zawiera tablicę `quotes` (rotacja dzienna) oraz 3 grupy (`dom`, `dzieci`, `tomasz`). Każda aplikacja definiuje pola: `id`, `prefix`, `suffix`, `description`, `url`, `status` (`active` | `planned`), `access` (`private` | `public`), `icon`, `accent`.
* **Synchronizacja stanu między subdomenami:** ciasteczko `bog_theme` zapisywane na `domain=.bogaleccy.com; path=/; SameSite=Lax; Secure` oraz `localStorage` (`bog_theme`, kompatybilność wsteczna z `fin_mode_v3`).
* **Brak backendu API i baz danych:** Hub nie wykonuje żadnych zapytań do D1 ani do prywatnych endpointów podaplikacji.

---

## 4. Kluczowe zasoby, trasy i przepływ danych

| Ścieżka | Rola | Dostępność publiczna |
| :--- | :--- | :--- |
| `/` (`index.html`) | Główny interfejs polany aplikacji | `200 OK` |
| `/apps.json` | Definicja kręgów, aplikacji i cytatów dnia | `200 OK` |
| `/brand/bog-tokens.css`, `/brand/bog-theme-init.js`, `/brand/bog-motion.*` | Publiczne pliki wspólnego systemu stylu i ruchu | `200 OK` |
| `/brand/assets/mouse-*.svg` | 9 wektorów myszy ładowanych przez `fetch()` | `200 OK` |
| `/icon.svg`, `/apple-touch-icon.png`, `/manifest.webmanifest` | Ikony przeglądarki i iOS PWA | `200 OK` |
| `/docs/*`, `/scripts/*`, `/brand/*.md`, `/brand/assets/*.png|jpg` | Dokumentacja, skrypty i źródła graficzne | **Zablokowane (`404` przez `.assetsignore`)** |

**Przepływ startu strony:** `bog-theme-init.js` (0 ms, brak FOUC) → `BogMotion.mount({ app: 'hub' })` (0 ms) → równoległy `fetch('/apps.json')` i wektorów SVG → render biegunowy/mobilny → `BogMotion.ready()` → rozkwitanie kręgów i kafelków.

---

## 5. Frontend, widoki i tryby `Spokój` / `Pro`

* **Desktop (`≥ 960 px`):** koncentryczny wycinek koła rysowany w SVG (`#concentric-canvas`) z etykietami kręgów na łukach (`DOM`, `DLA DZIECI`, `TOMASZ`), biegunowym pozycjonowaniem kafelków (max 3 na stronę kręgu) i pionową paginacją ze szklanymi strzałkami (aktywną już dla `DOM`, który ma 5 pozycji).
* **Mobile (`< 960 px`):** stos zaokrąglonych pasm z poziomą karuzelą, obsługą gestu swipe i zaglądającą myszką (easter egg „A kuku!” na kręgu `DLA DZIECI`).
* **Oznaczenia stanu i dostępu:** aktywne aplikacje mają ciepłe szkło; planowane są wyszarzone z obrysem przerywanym. Aktywne aplikacje `private` (`BogFinanse`, `BogKindle`) wyświetlają szklaną mini-kłódkę, a `public` czystą szałwiową kropkę.
* **Interaktywny medalion Hero:** pojedynczy klik wywołuje podmuch wiatru na listku; dwuklik odtwarza animację wejścia (`BogMotion.replay()`).
* **Przełącznik `Spokój` / `Pro`:** zmienia paletę całego Huba i natychmiast zapisuje wybór dla wszystkich subdomen `.bogaleccy.com`.

---

## 6. Konfiguracja, bezpieczeństwo i deploy

* **Konfiguracja:** `wrangler.jsonc` / `wrangler.toml` (Cloudflare Workers Static Assets podpięte do `bogaleccy.com`).
* **Bezpieczeństwo:** brak sekretów w projekcie; kluczowym mechanizmem ochrony danych projektowych jest `.assetsignore` weryfikowany w `scripts/audit-ecosystem.ps1` (wymagany HTTP `404` na `/docs/ARCHITECTURE.md`, `/scripts/sync-brand.ps1` i `/brand/BRAND.md`).
* **Lokalny cache:** `.wrangler/` wykluczony w `.gitignore`.

```powershell
# Podgląd lokalny
Set-Location "C:\Bogaleccy_Hub\Hub"
npx wrangler dev

# Audyt całego ekosystemu i test live Cloudflare
.\scripts\audit-ecosystem.ps1

# Propagacja zmian z brand/ do wszystkich subdomen
.\scripts\sync-brand.ps1

# Ręczny deploy (jeśli nie korzystasz z auto-deploy GitHub)
npx wrangler deploy
```

---

## 7. Znane ograniczenia v1 i plan na v2

### Ograniczenia v1
* `BogCytaty` widnieje w `apps.json` jako placeholder (`wkrótce link`) do czasu ustalenia docelowej publicznej ścieżki/subdomeny.
* Aktywna subdomena `gry.bogaleccy.com` (*Kraina Snów*) nie jest jeszcze podpięta pod kafelek `BogDzieci` w `apps.json`.
* Synchronizacja `brand/` między repozytoriami jest ręczna (wywoływana lokalnym skryptem `sync-brand.ps1`).

### Plan na v2
1. Aktywacja `BogCytaty` po uruchomieniu publicznego widoku cytatów oraz podpięcie `gry.bogaleccy.com` pod `BogDzieci` (po decyzji o jej docelowym hostingu).
2. Rozbudowa `scripts/sync-brand.ps1` o opcjonalny przełącznik `-IncludeSubapps` dla kolejnych repozytoriów (`BogDom`, `BogZdjęcia`, `BogWarsztat`).
3. Dodanie automatycznego testu smoke-check w GitHub Actions weryfikującego poprawność JSON w `apps.json` i kompletność `.assetsignore`.
