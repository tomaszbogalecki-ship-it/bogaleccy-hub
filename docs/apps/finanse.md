# BogFinanse (`finanse.bogaleccy.com`)

## 1. Rola i metryka aplikacji

| Pole | Wartość |
| :--- | :--- |
| **Aplikacja** | `BogFinanse` — domowy system kontroli rytmu wydatków, przepływów stałych, kredytów i celów |
| **URL produkcyjny** | `https://finanse.bogaleccy.com` |
| **Repozytorium lokalne** | `C:\Bogaleccy_Hub\Finanse` |
| **Poziom dostępu** | `private` |
| **Polityka Cloudflare Access** | Jedna aplikacja Self-hosted dla `finanse.bogaleccy.com`: polityka `Allow` dla domowników oraz `Service Auth` dla Service Tokenów integracyjnych (`Google Apps Script` oraz Worker `panel-kindle`). Brak osobnej aplikacji `Kindle Finance` (świadome uproszczenie v1). |
| **Status** | `v1` (produkcyjny, API `v4.1`, silnik Karty Rytmu `Model A` zasilany bezpośrednio z tabeli `fin_life_tx`). |

Aplikacja zastępuje ręczne kategoryzowanie paragonów i miesięczne estymacje prostym rytmem tygodniowym (`Pn–Nd`) z automatyczną synchronizacją operacji z banku BNP Paribas oraz dedykowanym feedem JSON dla kuchennego dashboardu `BogKindle`.

---

## 2. Stos technologiczny i architektura

* **Runtime / Backend:** Cloudflare Worker (TypeScript, jeden punkt wejścia `src/index.ts`) z weryfikacją JWT Cloudflare Access (JWKS po `TEAM_DOMAIN` i `POLICY_AUD`).
* **Baza danych:** Cloudflare D1 (SQLite), binding `DB` (baza `finanse-db`).
* **Serwowanie frontendu:** Cloudflare Workers Static Assets (binding `ASSETS`, katalog `public/`).
* **Frontend:** Vanilla HTML/CSS/ES6+ SPA bez kroku budowania (cache-busting przez parametry `?v=...`), spięty ze wspólnym design systemem ekosystemu `bogaleccy.com`.
* **Wykresy:** `ECharts` z dynamicznym mapowaniem palety z tokenów CSS (`chartColors()`).
* **Zewnętrzny pipeline wejściowy:** Google Apps Script (`v2.1`, Gmail REST API, trigger czasowy co 2h + heartbeat co 6h).
* **Zewnętrzny konsument wyjściowy:** Worker `panel-kindle` (`panelkindle.bogaleccy.com`), który odpytuje `/api/kindle/summary` i renderuje statyczny obraz PNG dla czytnika E-Ink.

```text
C:\Bogaleccy_Hub\Finanse\
├── src/
│   └── index.ts              # Router API, autoryzacja CF Access JWT, logika Model A (computeRhythmModel), zapytania D1
├── public/
│   ├── index.html            # Struktura SPA (4 zakładki + modal), cache-busting zasobów
│   ├── app.js                # Logika widoku, Karta Rytmu (v2.3), panel Pro fin_life_tx, wykresy ECharts
│   ├── styles.css            # Style aplikacji + reguły Karty Rytmu i panelu Pro
│   ├── icon.svg              # Samodzielna favikona
│   ├── apple-touch-icon.png  # Ikona iOS 180×180
│   └── brand/                # Zsynchronizowane z Hub: bog-tokens.css, bog-theme-init.js, bog-motion.css/.js
├── migrations/               # Migracje schematu D1 (SQL)
└── wrangler.jsonc            # Konfiguracja Workera, bindingów D1/ASSETS i blokady workers.dev
```

---

## 3. Model danych i integracje

### Kluczowe tabele D1 (`finanse-db`)

Schemat rozwijany przez `migrations/` (dodatkowo `fin_life_tx` posiada idempotentny bootstrap `ensureLifeTxTable` w runtime):

| Tabela | Rola w systemie |
| :--- | :--- |
| `fin_life_tx` | **Jedyne źródło prawdy dla Karty Rytmu (Model A).** Przechowuje codzienne transakcje „Na życie” (`id`, `tx_date`, `month_key`, `week_key`, `amount`, `title`, `source`, `excluded`, `created_at`). Zwroty sklepowe zapisywane są z ujemną kwotą; flaga `excluded` (`0`/`1`) pozwala miękko wykluczać operacje z obliczeń bez ich usuwania. Indeksy po `(month_key, excluded)` i `(week_key, excluded)`. |
| `fin_accounts` | Konta operacyjne i oszczędnościowe wraz z bieżącymi saldami aktualizowanymi przez sync BNP lub ręczne korekty. |
| `fin_flows` | Zdefiniowane przepływy cykliczne (koszty stałe, regularne wpływy, zlecenia na koperty) oraz flagi weryfikacji w bieżącym miesiącu. |
| `fin_envelopes` | Koperty celowe i buforowe (np. niezaplanowane, podróże) oraz ich bieżące salda. |
| `fin_goals` | Cele finansowe (aktywny cel, poduszka, wyjazdy) i stan ich realizacji. |
| `fin_debts` | Zobowiązania i kredyty (parametry harmonogramu i aktualne salda). |
| `fin_tasks` | Zadania miesięczne i checklisty powiązane z przepływami stałymi. |
| `fin_ledger` | Dziennik audytowy operacji (w tym wpisy `action_type = 'import'` używane do wyliczania wieku ostatniej synchronizacji `hoursSinceSync` i flagi `stale`). |
| `fin_undo_log` | Bufor historii akcji umożliwiający cofanie ostatnich zmian w UI. |

### Logika budżetowa (Model A — „Miękki hamulec”)

* **Ciągły tydzień (`Pn–Nd`):** grupowany po `week_key` (data poniedziałku), rozliczany względem stałej bazowej puli tygodniowej (`WEEKLY_CONTINUOUS_BUDGET`).
* **Tryb spokojny (`week.mode = "calm"`):** aktywuje się automatycznie po przekroczeniu lub wyczerpaniu miesięcznej puli „Na życie”. Zmniejsza cel tygodniowy o 25% (`WEEKLY_CALM_BUDGET`), przełącza etykietę tygodniową (`week.subLabel`) oraz zmienia podpis pod poziomicą z odchylenia tempa (`deltaClosed`) na realne przekroczenie budżetu miesiąca (`gaugeDisplayText`).
* **Poziomica miesięczna i 3 stany Zen:** odchylenie po zakończonych dniach miesiąca względem normy dziennej (skala `±5` norm dziennych, saturacja `gaugeClamped`). Stany: `behind` (`○`), `on_track` (`◎`), `ahead` (`●`). Brak synchronizacji powyżej 8h aktywuje flagę `stale`.
* **Podział nadwyżki `75/25`:** wyliczany wyłącznie przy wyraźnej nadwyżce w stanie `ahead` (w schodkach stabilizujących) i pokazywany tylko w SPA (celowo pomijany na Kindle’u).

### Integracje

1. **Wejście — Google Apps Script (`syncBnpDaily`, v2.1):**
   * Pobiera wiadomości przez Gmail REST API z etykiety `finanse-bnp` (`newer_than:7d`), zachowując stan przetworzonych ID oraz rekoncyliacji blokad kartowych w `PropertiesService`.
   * Parsuje 4 typy maili BNP Paribas: saldo księgowe (z odejmowaniem nierozliczonych blokad kartowych metodą subset-sum w oknie 5 dni), autoryzacje kartowe, obciążenia i uznania.
   * Klasyfikuje regułami `DEBIT_FLOW_RULES` i `REGULAR_INCOME_RULES` (odznaczając stałe przepływy i zasilając koperty), filtruje przelewy własne/subskrypcje przez `isExcludedFromLifeSpend_`, a pozostałe wydatki codzienne oraz zwroty sklepowe wysyła jako `lifeTransactions` w idempotentnym batchu (`batchId`) do `POST /api/import/bnp`.
   * Przy braku nowych maili wysyła co 6h pusty heartbeat podtrzymujący aktualność statusu synca.
2. **Wyjście — `BogKindle` (`panel-kindle`):**
   * Pobiera `GET /api/kindle/summary` z wykorzystaniem Service Tokena przechowywanego w sekretach Workera `panel-kindle` i renderuje obiekt `rhythm` na ekran E-Ink.

---

## 4. Kluczowe endpointy API i przepływ danych

Wszystkie endpointy `/api/*` wymagają ważnego JWT Cloudflare Access (użytkownik lub Service Token).

| Metoda | Ścieżka | Rola | Co zwraca |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Diagnostyka Workera, autoryzacji CF Access i łączności z D1 | `{ ok, version, user, isService, dbConnected, tablesCount, monthKeyWarsaw, serverTimeUtc }` |
| `GET` | `/api/dashboard` | Główny stan dla SPA (`BogFinanse`) | `{ ok, user, month, summary, rhythm, lifeTransactions, syncStatus, ... }` (konta, przepływy, koperty, kredyty, cele, zadania; `lifeTransactions` ograniczone do bieżącego miesiąca/tygodnia, max 200 rekordów) |
| `GET` | `/api/kindle/summary` | Skondensowany kontrakt dla `panel-kindle` (obsługuje `?mode=discreet\|full`) | `{ ok, mode, updatedAt, rhythm, ... }` — pełny obiekt `rhythm` (status Zen, `week`, `month`, `gaugePct`, `gaugeDisplayText`, `edgeBanner`, `stale`) oraz pola celów/tempa dla wstecznej kompatybilności |
| `POST` | `/api/import/bnp` | Idempotentny ingestion danych z Google Apps Script | Przyjmuje `batchId`, `accounts`, `accountDeltas`, `envelopes`, `verifiedFlowIds`, `extraIncomes`, `recentDebits`, `lifeTransactions`; zapisuje do D1 (`INSERT OR IGNORE` w `fin_life_tx`), zwraca `{ ok, verified, lifeTxQueued, ... }` |
| `POST` | `/api/life-tx/toggle` | Przełączenie flagi `excluded` w `fin_life_tx` (panel Pro) | Przyjmuje `{ id, excluded }`; aktualizuje rekord i zwraca `{ ok, id, excluded }` |
| `GET` / `POST` / `PATCH` | `/api/flows`, `/api/goals`, `/api/loans` *(+ mutacje kont/kopert/zadań/undo)* | Zarządzanie przepływami, celami, kredytami i korektami z poziomu zakładek SPA | Status `{ ok }` i zaktualizowane encje (klient przeładowuje stan przez `loadData()`) |

**Przepływ danych (end-to-end):**
`BNP Paribas (maile)` → `Gmail (label:finanse-bnp)` → `Apps Script v2.1 (co 2h / heartbeat 6h)` → `POST /api/import/bnp` → `Cloudflare D1 (finanse-db)` → `GET /api/dashboard` (SPA na telefon/desktop) oraz `GET /api/kindle/summary` → `Worker panel-kindle` → `PNG na Kindle E-Ink`.

---

## 5. Frontend, widoki i tryby `Spokój` / `Pro`

### Nawigacja i widoki SPA
Dolny pasek nawigacji dzieli aplikację na 4 widoki: **`Start`**, **`Przepływ`**, **`Kredyty`**, **`Cele`** + centralny przycisk akcji (`+`).

### Podział trybów `Spokój` (`calm`) vs `Pro` (`pro`)
Sterowany wspólnym atrybutem `data-theme="calm"` / `data-theme="pro"` na elemencie root (zastąpił dawne klasy `body.theme-pro`) oraz klasami pomocniczymi `.calm-only` / `.pro-only`:

* **Widok `Spokój` (`calm` — domyślny na co dzień):**
  * **Karta Rytmu (`#rhythmCard`):** pasek ostrzegawczy `#rhythmStaleBar` (tylko gdy `stale === true`), ikona Zen SVG + etykieta statusu + licznik dni (`daysLeftShort`), pigułka stanu brzegowego `#rhythmEdgeBanner` (tylko przy przekroczeniu/wyczerpaniu miesiąca), pojedyncza kwota tygodniowa z dynamicznym podpisem (`week.subLabel`), symetryczna poziomica miesięczna z podpisem `gaugeDisplayText`, dyskretny pasek podziału `75/25` (tylko przy wysokiej nadwyżce).
  * **Duet kafelków celów:** `Aktywny cel` oraz `Podróże`.
  * Celowo ukryte: surowe salda bankowe, techniczne sumy miesięczne/tygodniowe i lista pojedynczych transakcji.
* **Co odsłania `.pro-only` (`Pro`):**
  * **Pasek metadanych (`#rhythmProMeta`):** wskaźnik świeżości synca BNP (`v41-sync-pill`), saldo konta głównego oraz realne sumy `Miesiąc: wydano / budżet` i `Tydzień: wydano / budżet`.
  * **Zwijany panel transakcji (`#rhythmTxDetails`):** lista rekordów `fin_life_tx` z filtrami `Tydzień` / `Miesiąc` / `Wykluczone`, sumą aktywnych pozycji, przełącznikiem sortowania `Data ↓` / `Kwota ↓` oraz akcją 1-kliknięciową `Wyklucz` / `Przywróć` (`POST /api/life-tx/toggle`).
  * Rozszerzone dane diagnostyczne i konfiguracyjne w pozostałych zakładkach.

### Integracja ze wspólnym design systemem ekosystemu
* **`bog-theme-init.js`:** ładowany synchronicznie w `<head>` przed renderowaniem DOM; odczytuje zapisany motyw i ustawia `data-theme`, eliminując biały błysk (FOUC) oraz utrzymując spójność z pozostałymi subdomenami `bogaleccy.com`.
* **`bog-tokens.css`:** dostarcza współdzielone zmienne CSS (paleta leśna/szałwiowa, typografia, promienie, kontrasty dla trybów `calm` i `pro`).
* **`bog-motion.js`:** obsługuje spójne animacje wejścia (`.bog-reveal`) i reakcje dotykowe (`.bog-pressable`).
* **Dynamiczne `chartColors()` w ECharts:** funkcja pomocnicza odczytuje bieżące wartości zmiennych CSS z `getComputedStyle(document.documentElement)` w momencie budowania opcji wykresu i przy przełączeniu `data-theme`, dzięki czemu wykresy nie mają zahardkodowanych kolorów i natychmiast dopasowują się do aktywnego motywu.

---

## 6. Konfiguracja, bezpieczeństwo i deploy

### `wrangler.jsonc` i model bezpieczeństwa
* Punkt wejścia: `src/index.ts`.
* Blokada domyślnych adresów Cloudflare wymuszająca ruch wyłącznie przez własną domenę za Cloudflare Access:
  * `"workers_dev": false`
  * `"preview_urls": false`
* Bindingi (wyłącznie nazwy):
  * `DB` — Cloudflare D1 (`finanse-db`)
  * `ASSETS` — zasoby statyczne (`public/`)
* Sekrety Workera (Cloudflare `secret_text`, mają priorytet nad `vars`):
  * `TEAM_DOMAIN` — pełny URL domeny Cloudflare Zero Trust do pobierania kluczy JWKS
  * `POLICY_AUD` — AUD aplikacji Cloudflare Access przypiętej do `finanse.bogaleccy.com`
* Właściwości skryptu w Google Apps Script (`PropertiesService.getScriptProperties()`):
  * `API_BASE_URL` (wskazuje na `https://finanse.bogaleccy.com`)
  * `CF_CLIENT_ID`
  * `CF_CLIENT_SECRET`

### Komendy uruchomienia i wdrożenia (`C:\Bogaleccy_Hub\Finanse`)

```powershell
# Uruchomienie lokalne (dev)
npx wrangler dev

# Walidacja bundla i bindingów bez publikacji
npx wrangler deploy --dry-run

# Zastosowanie migracji D1 na produkcji
npx wrangler d1 migrations apply finanse-db --remote

# Deploy produkcyjny na Cloudflare Workers
npx wrangler deploy

# Podgląd ostatnich wdrożeń
npx wrangler deployments list
```

---

## 7. Znane ograniczenia v1 i plan na v2

### Ograniczenia i dług techniczny v1
* **Brak granulacji uprawnień Service Tokenów w Workerze:** przy jednej aplikacji Cloudflare Access dla całej domeny `finanse.bogaleccy.com` każdy dopuszczony Service Token ma dostęp do całego `/api/*` (Worker nie ogranicza jeszcze tokena `panel-kindle` wyłącznie do `GET /api/kindle/summary`).
* **Reguły wykluczeń rozproszone w Apps Script:** dodanie nowej cyklicznej pozycji pomijanej w „Na życie” wymaga edycji regexu `isExcludedFromLifeSpend_` w Google Apps Script (albo każdorazowego kliknięcia `Wyklucz` w panelu Pro).
* **Wykluczenie transakcji nie zasila/nie obciąża kopert:** kliknięcie `Wyklucz` w `fin_life_tx` zdejmuje wydatek z licznika tygodnia/miesiąca, ale nie koryguje automatycznie salda koperty (np. `Niezaplanowane`, `Podróże`) ani postępu celu.
* **Heurystyczna rekoncyliacja blokad kartowych:** dopasowanie autoryzacji kartowych do późniejszego salda księgowego BNP odbywa się po stronie stanu `PropertiesService` w Apps Script (algorytm subset-sum, TTL 5 dni), co przy nietypowych zbiegach operacji może wymagać okresowego wyrównania salda konta w UI.
* **Zahardkodowane stałe i etykiety:** progi budżetowe (`WEEKLY_CONTINUOUS_BUDGET`, `WEEKLY_CALM_BUDGET`) oraz etykiety stanów Zen są zaszyte w kodzie (etykiety stanów czekają na podmianę na łagodniejszy copywriting).
* **Wersja narzędzi:** projekt używa `wrangler` v3 (zalecana migracja do `wrangler@4`).

### Plan na v2
1. **Izolacja read-only w kodzie Workera:** ograniczenie dedykowanego Service Tokena `panel-kindle` wyłącznie do `GET /api/kindle/summary` (HTTP `403` na reszcie `/api/*`) bez tworzenia dodatkowych aplikacji Access.
2. **Wykluczenie z przypisaniem do koperty/celu:** akcja w panelu Pro pozwalająca jednym kliknięciem wykluczyć transakcję z `fin_life_tx` i jednocześnie odjąć jej kwotę ze wskazanej koperty lub celu.
3. **Auto-reguły wykluczeń w D1:** tabela wzorców („Zawsze pomijaj”) zarządzana z poziomu UI Pro, egzekwowana bezpośrednio podczas `POST /api/import/bnp`.
4. **Konfigurowalne progi i copywriting:** przeniesienie progów tygodnia/miesiąca oraz etykiet statusów Zen do tabeli ustawień D1 i synchronizacja nowych etykiet z `BogKindle`.
5. **Aktualizacja toolchaina:** upgrade `wrangler` do v4 oraz ujednolicenie ewentualnych korekt salda po stronie backendu.
