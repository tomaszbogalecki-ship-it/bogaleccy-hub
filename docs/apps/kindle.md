# BogKindle — dokumentacja techniczna v1

Plik docelowy: `Hub/docs/apps/kindle.md`  
Stan dokumentacji: 2026-12-21  
Źródło prawdy: aktualny kod repozytorium `panel-kindle`, konfiguracja Cloudflare oraz potwierdzone testy integracji. Historia rozmów i stare instrukcje nie zastępują kodu.

## 1. Rola i metryka aplikacji

| Pole | Wartość |
|---|---|
| Aplikacja | BogKindle |
| URL produkcyjny | https://panelkindle.bogaleccy.com/ |
| Repozytorium | https://github.com/tomaszbogalecki-ship-it/panel-kindle |
| Repo lokalne | `C:\Bogaleccy_Hub\panel-kindle` |
| Dokumentacja centralna | `C:\Bogaleccy_Hub\Hub\docs\apps\kindle.md` |
| Poziom dostępu | `private`; wyjątek: ograniczony formularz dodawania cytatów |
| Worker | `panel-kindle` |
| Baza D1 | `panel-kindle-db`, binding `DB` |
| Assets | binding `ASSETS`, katalog `dist/public` |
| Czytnik | Kindle 10. generacji, oznaczenie J9G298; KOReader i zmodyfikowana `trmnl.koplugin` |
| Strefa czasu | `Europe/Warsaw` |
| Status v1 | Integracje WWW, finansów i punktów potwierdzone; końcowy test fizycznego czytnika pozostaje do potwierdzenia |
| Wersja kodu/pakietu | Linia `20.3`; niezależna od oznaczenia etapu ekosystemu „v1” |

Funkcje:
- ekran domowy: dzień, data, zegar, pogoda dla Chwaszczyna, kalendarz, cytat i finanse;
- kalendarz miesięczny z wyborem dnia;
- punkty, aktywności i nagrody dzieci;
- dodawanie cytatów z telefonu;
- podgląd obrazu Kindle i konfiguracja integracji w przeglądarce.

Dostęp przeglądarkowy: Cloudflare Access, polityka `Only Tomasz i natka` oraz dodatkowa allowlista aplikacji. Prywatne adresy użytkowników są konfiguracją, nie dokumentacją.

Najważniejsze pliki:
- `src/index.ts` — bramka HTTP, autoryzacja i routing;
- `src/access.ts` — walidacja Cloudflare Access JWT;
- `app/page.tsx`, `app/globals.css` — panel WWW;
- `lib/panel.ts` — kalendarz, pogoda i cache;
- `lib/quotes.ts` — cytaty;
- `lib/finance.ts`, `lib/finance-screen.ts` — finanse;
- `lib/kids.ts` — most do Krainy Snów;
- `lib/screen.ts`, `lib/*-screen.ts`, `lib/raster.ts` — obrazy E-Ink;
- `lib/kindle-control.ts`, `lib/plugin-source.json` — generowanie wtyczki;
- `wrangler.jsonc` — konfiguracja produkcyjna;
- `migrations/` — schemat bazy panelu.

## 2. Architektura end-to-end (diagram przepływu)

```mermaid
flowchart TD
    G["Wspólny Google Calendar"] -->|"prywatny iCal; pobieranie HTTPS"| W["Worker panel-kindle"]
    P["Open-Meteo / MET Norway"] -->|"publiczne API pogody"| W
    F["BogFinanse: finanse.bogaleccy.com"] -->|"Service Token; GET /api/kindle/summary"| W
    K["Kraina Snów na Sites: gry.bogaleccy.com"] <-->|"x-kindle-bridge-key; GET/POST /api/kindle"| W

    B["Telefon / desktop"] <-->|"sesja Cloudflare Access"| W
    Q["Prywatny formularz cytatów"] -->|"osobny klucz formularza"| W
    W <-->|"konfiguracja, cache, cytaty"| D["D1 panel-kindle-db"]

    W --> R["Renderer rastrowy 600×800"]
    R -->|"PNG + metadane TRMNL"| E["KOReader trmnl.koplugin"]
    E -->|"Service Token + klucz urządzenia; odświeżanie i operacje punktów"| W

    O["Outlook"] -.->|"ewentualna automatyzacja; niepotwierdzona w v1"| PA["Power Automate"]
    PA -.-> G
    S["Google Sheets"] -.->|"ewentualna automatyzacja; niepotwierdzona w v1"| GAS["Google Apps Script"]
    GAS -.-> G
```

Potwierdzony tor kalendarza v1:
1. Wydarzenia istnieją we wspólnym kalendarzu Google.
2. Worker pobiera prywatny feed iCal.
3. Zapisuje feed w cache D1 i rozwija wydarzenia/powtórzenia.
4. Renderer przygotowuje ekran dzienny lub miesięczny.
5. Kindle pobiera PNG.

Nie ma potwierdzonego wdrożenia Power Automate, Google Apps Script ani Google Sheets jako elementów synchronizacji kalendarza BogKindle. Repozytorium nie zawiera ich kodu, identyfikatorów ani harmonogramów. Przerywane połączenia na diagramie oznaczają potencjalne rozszerzenia, nie działające komponenty v1.

Podział danych:
- `panel-kindle-db`: konfiguracja kalendarza, cache, cytaty, ewentualnie zaszyfrowane poświadczenia finansów;
- baza BogFinanse: transakcje i obliczenia finansowe;
- baza Krainy Snów na Sites: punkty, aktywności, nagrody i historia operacji.

Nie kopiować finansów ani punktów do bazy panelu jako drugiego źródła prawdy.

## 3. Podział na warstwę WWW i warstwę E-Ink

### WWW

`/` i `/finance` obsługują telefon oraz desktop.

- React, bundlowany przez esbuild.
- Bogaleccy Liquid Glass, motywy `Spokój` i `Pro`.
- Ustawienia, cytaty, podgląd PNG i interakcje.
- Podgląd korzysta z tego samego renderera co Kindle.
- Zegar i pola dotykowe mogą być nakładane na obraz przez klienta WWW.
- Kolejność widoków: kalendarz — Dom — dzieci/punkty.
- Przyciski pod podglądem umożliwiają nawigację bez gestów.

### E-Ink

Czytnik nie renderuje strony WWW. Otrzymuje obraz PNG oraz metadane interakcji.

- Referencyjna geometria: `600×800`; obsługiwane skalowanie do wymiarów urządzenia.
- Białe tło, czerń i proste szarości.
- Bez Liquid Glass, animacji, gradientów i ciemnego motywu.
- Wykres finansowy: czarne wypełnienie, szrafura i znaczniki.
- KOReader obsługuje dotknięcia, gesty, odświeżanie i lokalny zegar.
- Przesunięcie palcem w prawo z Domu: kalendarz po lewej.
- Przesunięcie palcem w lewo z Domu: dzieci po prawej.
- Plus dziecka otwiera duże ikony aktywności; kółka oznaczają liczbę punktów.
- Wybranie aktywności zapisuje ją bez dodatkowego potwierdzenia.
- Przekazanie nagrody nadal wymaga potwierdzenia rodzica.

Finanse:
- jeden wspólny widok, bez przełącznika pełny/dyskretny;
- Worker pobiera API z `mode=full` dla zgodności z kontraktem;
- renderer preferuje obiekt `rhythm`;
- pokazuje status, dni, niewielką kwotę tygodniową i poziomicę miesięczną;
- używa `week.subLabel`, `gaugeDisplayText` i `gaugeDisplayValue`, gdy dostępne;
- nie pokazuje w nowym widoku nagrody 75/25, salda kont, budżetu miesięcznego ani celów;
- brak `rhythm` uruchamia starszy renderer zgodności;
- dotknięcie sekcji finansowej ukrywa kwoty; to funkcja prezentacji, nie osobny poziom autoryzacji.

## 4. Endpointy, harmonogramy i integracje zewnętrzne

### Endpointy panelu

Wszystkie endpointy administracyjne chroni bramka `src/index.ts`.

| Metoda | Endpoint | Funkcja / dostęp |
|---|---|---|
| GET | `/` | Panel zarządzania; właściciele |
| GET | `/finance` | Ustawienia połączenia finansów; właściciele |
| GET | `/api/health` | Wersja aplikacji i obecność bindingu DB |
| GET | `/api/state` | Pogoda, kalendarz, cytat i uprawnienia |
| POST | `/api/settings` | Zapis/odłączenie źródła kalendarza |
| GET | `/api/display` | Metadane TRMNL dla zalogowanego użytkownika |
| GET | `/api/screen` | Obraz PNG podglądu |
| GET | `/api/quotes` | Bieżący cytat |
| POST | `/api/quotes` | Dodanie cytatu |
| GET | `/api/quotes/archive` | Stronicowane archiwum |
| GET | `/api/quotes/archive?format=csv` | Eksport archiwum |
| GET | `/api/quote-link` | Wygenerowanie prywatnego linku formularza |
| GET | `/cytat` | Formularz bez logowania; ograniczony wyjątek Access |
| POST | `/public/quote` | Zapis cytatu z kluczem formularza |
| GET/POST | `/api/kids` | Odczyt punktów / przekazanie operacji do gry |
| GET/POST | `/api/finance/settings` | Stan / bezpieczny zapis poświadczeń finansów |
| GET | `/api/finance/settings?check=1` | Test API bez ujawniania kwot i sekretów |
| GET | `/api/kindle-package` | Spersonalizowany ZIP wtyczki; właściciele |
| GET | `/device/api/display` | Metadane TRMNL; autoryzacja urządzenia |
| GET | `/device/api/screen` | PNG; autoryzacja urządzenia |
| GET/POST | `/device/api/kids` | Odczyt/zapis punktów; autoryzacja urządzenia |

`/device` jest adresem bazowym wtyczki, nie stroną WWW. HTTP 404 dla samego `/device` jest oczekiwane.

Parametry renderowania obejmują:
- `view=home|calendar|kids|activities`;
- `month`, `day`, `child`, `page`;
- `privacy=hidden|visible`;
- `width`, `height`;
- `client=finance-v2` w protokole wtyczki.

`/api/display` zwraca m.in. `image_url`, `filename`, `refresh_rate`, metadane zegara i obszary dotykowe. Wariant urządzenia wskazuje obrazy pod `/device/api/screen`. Znacznik czasu ogranicza użycie starego obrazu.

### Harmonogramy

| Mechanizm | Interwał / zachowanie |
|---|---|
| KOReader: Dom i kalendarz | 900 s |
| KOReader: dzieci i aktywności | 120 s |
| KOReader: lokalny zegar | Co minutę; bez pobierania danych |
| Panel WWW: stan | Co 60 s |
| Cache Google iCal | 10 min; odświeżenie przy żądaniu |
| Cache pogody | 15 min; odświeżenie przy żądaniu |
| Cache pomocniczy MET Norway | 3 h |
| Wybór cytatu dnia | Przy pierwszym odczycie danego dnia |

Worker nie ma potwierdzonego Cron Triggera. Cache jest odświeżany przy żądaniach, nie przez niezależny harmonogram.

Cytaty:
- ostatni nowy cytat dodany danego dnia zastępuje wcześniejszy cytat tego dnia;
- w kolejne dni wybierany jest losowy cytat, a wybór zapisuje się w `quote_days`;
- przy dostępnych alternatywach pomijany jest cytat z poprzedniego dnia;
- powtórzenie tego samego `requestId` nie tworzy duplikatu.

### Integracje

| Integracja | Mechanizm | Autoryzacja / ograniczenia |
|---|---|---|
| Google Calendar | Prywatny feed iCal HTTPS | Sekretny adres zapisany w D1; nie publikować |
| Outlook / Power Automate | Brak potwierdzonego flow v1 | Nie zakładać automatycznej synchronizacji |
| Google Apps Script / Sheets | Brak potwierdzonego komponentu kalendarza v1 | Brak udokumentowanych triggerów, scope’ów i identyfikatorów |
| Pogoda | Open-Meteo; awaryjnie MET Norway | Bez klucza; lokalizacja Chwaszczyno |
| BogFinanse | `GET https://finanse.bogaleccy.com/api/kindle/summary?mode=full` | Osobny Service Token trzymany w Workerze |
| Kraina Snów | `GET/POST https://gry.bogaleccy.com/api/kindle` | `x-kindle-bridge-key: KINDLE_BRIDGE_KEY` |

Google iCal:
- walidator v1 dopuszcza feedy Google pod `/calendar/ical/`, zakończone `.ics`;
- nie traktować go jako obsługi dowolnego iCal;
- wcześniejsza koncepcja iCloud nie opisuje aktualnej integracji;
- timeout pobrania 10 s; cache może zachować poprzednie dane;
- parser obsługuje powtórzenia, wyjątki i anulowane wydarzenia;
- wydarzenie musi istnieć w kalendarzu, którego feed podłączono.

BogFinanse:
- timeout 5 s; brak przekierowań;
- awaria finansów nie powinna blokować pozostałej części ekranu;
- nazwy `mode` w kontrakcie nie oznaczają przełącznika w UI;
- ewentualny Apps Script importujący dane bankowe należy do dokumentacji BogFinanse, nie do bezpośredniej synchronizacji kalendarza Kindle.

Kraina Snów:
- aplikacja nadal hostowana na Sites; własna subdomena nie oznacza migracji jej bazy;
- `DREAMS_ORIGIN` ustawia adres API; bez konfiguracji kod zachowuje starszy hostname Sites;
- sekret musi mieć identyczną wartość w grze i Workerze panelu;
- nowy most używa dedykowanego nagłówka; backend gry zachowuje zgodność ze starszym `Authorization`;
- zapis używa `requestId`, rewizji stanu i kontroli konfliktów;
- po niepewnym zapisie ponawiać ten sam identyfikator; nie tworzyć nowej operacji automatycznie;
- punktacja i archiwizacja aktywności pochodzą z gry, nie z renderera.

## 5. Konfiguracja Cloudflare Access i bezpieczeństwo

### Aplikacje Access

| Obszar | Polityka |
|---|---|
| `panelkindle.bogaleccy.com` | Allow dla uprawnionych właścicieli |
| `panelkindle.bogaleccy.com/device/api/*` | Osobna aplikacja `Kindle Device`; `Service Auth` z tokenem czytnika |
| `/cytat` i `/public/quote` | Ograniczony `Bypass` dla formularza; zapis nadal wymaga klucza |
| Integracja z `finanse.bogaleccy.com` | `Service Auth` przypisany do istniejącej aplikacji finansów |

W minimalnej architekturze v1 nie jest wymagana osobna aplikacja `Kindle Finance`. Nie utożsamiać tokena finansów z tokenem fizycznego czytnika.

Kluczowe reguły:
- samo utworzenie tokena nie daje uprawnień; polityka musi być przypisana do aplikacji;
- nagłówki Service Tokena: `CF-Access-Client-Id`, `CF-Access-Client-Secret`;
- Worker weryfikuje JWT: podpis RS256, issuer, AUD i wymagane claims czasowe;
- właściciele są dodatkowo sprawdzani przez `FINANCE_ADMIN_EMAILS`;
- urządzenie jest weryfikowane przez `DEVICE_POLICY_AUD`, tożsamość tokena oraz `x-dom-device-key`;
- `KINDLE_SITE_TOKEN` nie jest Client Secret Cloudflare;
- Worker usuwa przychodzące nagłówki tożsamości Sites i ustawia je dopiero po własnej weryfikacji;
- token urządzenia nie daje dostępu do ustawień ani pakietu instalacyjnego;
- formularz cytatów nie udostępnia danych kalendarza, finansów ani punktów;
- prywatny link formularza zawiera sekret we fragmencie URL; nie zapisywać pełnego linku w dokumentacji.

Konfiguracja `wrangler.jsonc`:
- `workers_dev: false`;
- `preview_urls: false`;
- `keep_vars: true`;
- `compatibility_flags: ["global_fetch_strictly_public"]`;
- custom domain dla `panelkindle.bogaleccy.com`;
- `assets.run_worker_first: true`.

### Zmienne i sekrety

| Nazwa | Typ / rola |
|---|---|
| `TEAM_DOMAIN` | Text; issuer Cloudflare Access |
| `POLICY_AUD` | Text; AUD panelu właścicielskiego |
| `DEVICE_POLICY_AUD` | Text; AUD aplikacji Access urządzenia |
| `FINANCE_ADMIN_EMAILS` | Text; prywatna allowlista, lista rozdzielona przecinkami |
| `KINDLE_CF_ACCESS_CLIENT_ID` | Secret; identyfikator tokena czytnika |
| `KINDLE_CF_ACCESS_CLIENT_SECRET` | Secret; sekret tokena czytnika |
| `KINDLE_SITE_TOKEN` | Secret; dodatkowy klucz czytnika |
| `FINANCE_CF_ACCESS_CLIENT_ID` | Secret; token do odczytu BogFinanse |
| `FINANCE_CF_ACCESS_CLIENT_SECRET` | Secret; sekret tokena finansowego |
| `FINANCE_SEAL_KEY` | Opcjonalny Secret; klucz AES-GCM dla poświadczeń zapisanych przez formularz |
| `KINDLE_BRIDGE_KEY` | Secret; wspólny klucz panelu i Krainy Snów |
| `QUOTES_SUBMIT_KEY` | Secret; zapis cytatów bez logowania |
| `DREAMS_ORIGIN` | Adres API gry; docelowo `https://gry.bogaleccy.com` |
| `QUOTES_FORM_URL` | Historyczna/opcjonalna konfiguracja; aktualny link generuje `/api/quote-link` |

Prywatny adres iCal jest przechowywany jako `panel_config.calendar_url`, a nie jako zmienna środowiskowa. Baza i eksporty zawierające ten adres są poufne.

Poświadczenia finansów:
1. Priorytet mają sekrety `FINANCE_CF_ACCESS_CLIENT_ID/SECRET`.
2. Alternatywnie formularz `/finance` zapisuje poświadczenia zaszyfrowane AES-GCM w `finance_credentials`, z użyciem `FINANCE_SEAL_KEY`.
3. Nie kopiować szyfrogramu bez zapewnienia zgodnego klucza.
4. Przy konfiguracji środowiskowej formularz nie nadpisuje tych sekretów.

Odpowiedzi danych i obrazów używają `no-store`. Nie logować kluczy, pełnych prywatnych URL, treści kalendarza ani danych finansowych.

## 6. Integracja z Design Systemem Bogaleccy

Warstwa WWW korzysta ze wspólnych plików w `public/brand/`:
- `bog-theme-init.js`;
- `bog-tokens.css`;
- `bog-motion.css`;
- `bog-motion.js`;
- wspólnych wektorów marki.

Kolejność w `assets/index.html`:
1. synchroniczny `bog-theme-init.js`;
2. `bog-tokens.css`;
3. `bog-motion.css`;
4. `bog-motion.js`;
5. style aplikacji.

Motywy:
- `Spokój`: `data-theme="calm"`;
- `Pro`: `data-theme="pro"`;
- zmiana wyłącznie przez `window.setBogTheme(...)`;
- wspólne ciasteczko domenowe;
- bez automatycznego wyboru Pro na podstawie ciemnego motywu systemowego.

Nagłówek:
- mysz SVG inline;
- `.bog-wordmark`, `.bog-prefix`, `.bog-suffix`;
- kolory z tokenów;
- link powrotu do `https://bogaleccy.com`;
- pola dotykowe minimum 44 px i uwzględnienie safe area iPhone’a.

Aktualna konfiguracja startowa:

```js
BogMotion.mount({
  app: "kindle",
  prefix: "Bog",
  suffix: "Kindle",
  subtitle: "Panel domowy",
  minDuration: 950,
  maxWait: 3500
});
```

`BogMotion.ready()` jest wywoływane w `.finally()` po pierwszym pobraniu stanu.

Ikony:
- favicon: `/icon.svg?v=1`;
- samodzielny SVG z własnymi kolorami; bez zależności od zmiennych CSS dokumentu;
- `/favicon.ico` przekierowuje do SVG;
- Apple Touch Icon: `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`;
- wektory nagłówka inline i favicon to różne sposoby użycia grafiki.

Status synchronizacji w `v1.0.0`: `public/brand/bog-motion.*` (v1.1 z presetem `kindle`) oraz `public/apple-touch-icon.png` (`180×180`) zostały zsynchronizowane i wypchnięte do repozytorium `panel-kindle` — po wdrożeniu wymagają przebudowania paczki (`npm run deploy`), aby trafiły do `dist/public`.

Style marki nie są używane przez renderer E-Ink.

## 7. Deployment, diagnostyka i plan na v2

### Deployment

```powershell
cd C:\Bogaleccy_Hub\panel-kindle
git pull --ff-only
npm ci
npm run check
npm run deploy
```

`npm run deploy` wykonuje build i `wrangler deploy`.

Build:
- `assets/` i `public/` → `dist/public`;
- `src/client.tsx` → JS/CSS panelu;
- `src/index.ts` → `dist/index.js`.

Po wdrożeniu sprawdzić custom domain i `Current Version ID`. Nie zmieniać sekretów przy zwykłej aktualizacji kodu.

Nowa baza:
```powershell
npx wrangler d1 migrations list panel-kindle-db --remote
npx wrangler d1 migrations apply panel-kindle-db --remote
```

Przed migracją istniejącej bazy sprawdzić schemat i wykonać kopię:
```powershell
npx wrangler d1 export panel-kindle-db --remote --output=panel-kindle-backup.sql
```

Eksport zawiera dane prywatne. Nie umieszczać go w repozytorium.

Tabele panelu:
- `panel_config`;
- `panel_cache`;
- `quotes`;
- `quote_days`;
- `finance_credentials`.

Migracje nie przenoszą danych ze starego Sites. Cytaty i konfigurację kalendarza przeniesiono osobnym prywatnym importem. Nie uruchamiać importu ponownie bez sprawdzenia aktualnej bazy.

### Konfiguracja Kindle

Pakiet pobiera zalogowany właściciel z `/api/kindle-package`.

Zawartość:
- `trmnl.koplugin/main.lua`;
- pozostałe pliki wtyczki;
- `apikey.txt` — klucz urządzenia;
- `cf-access.txt` — Client ID i Client Secret czytnika w dwóch liniach;
- instrukcja instalacji.

Pakiet zawiera sekrety. Nie wysyłać go do repozytorium ani innym użytkownikom.

Instalacja:
1. Zamknąć KOReader.
2. Skopiować dotychczasową wtyczkę jako backup.
3. Zastąpić `koreader/plugins/trmnl.koplugin` folderem z ZIP.
4. Uruchomić KOReader ponownie.
5. Base URL: `https://panelkindle.bogaleccy.com/device`.
6. Włączyć Wi-Fi, ustawić poprawny czas urządzenia.
7. `TRMNL Display → Fetch screen now` — test jednorazowy.
8. Włączyć `Keep alive`, wyłączyć `Auto suspend timeout`.
9. `Start dashboard` — automatyczne odświeżanie.

`Fetch screen now` nie uruchamia samoczynnie pętli odświeżania.

Zegar:
- aktualizowany lokalnie co minutę;
- offset strefy pobierany przy synchronizacji;
- nie wymaga osobnego zapytania sieciowego na każdą minutę;
- podczas uśpienia/nieaktywnego panelu aktualizacja nie działa.

TLS:
- wygenerowana wtyczka używa weryfikacji łańcucha certyfikatu i nazwy hosta;
- wymaga zgodnego LuaSec oraz zaufanego CA bundle na urządzeniu;
- nie przywracać `verify="none"` jako standardowej naprawy;
- nie podąża za przekierowaniami z poświadczeniami.

### Diagnostyka

| Objaw | Sprawdzenie |
|---|---|
| „Panel nie jest jeszcze gotowy” | Binding `DB`, migracje, logi Workera |
| Finanse niedostępne | `/api/finance/settings?check=1` po zalogowaniu |
| Punkty niedostępne | `/api/kids`; odpowiedź powinna zawierać `revision` i `children` |
| HTTP 400 / brak JSON z gry | Aktualny `DREAMS_ORIGIN`, wdrożony nowy nagłówek, pełna wartość `KINDLE_BRIDGE_KEY` |
| HTTP 401 na API gry | Niezgodny klucz mostu |
| HTTP 403 na Kindle | Polityka `Service Auth` przypisana do `Kindle Device`, właściwy token, zakres ścieżki |
| Worker odrzuca urządzenie | `DEVICE_POLICY_AUD`, Client ID zgodny z JWT, `KINDLE_SITE_TOKEN` |
| Obraz poprawny tylko po ręcznym pobraniu | `Start dashboard`, Keep alive, uśpienie, Wi-Fi |
| Stary ekran | Data odświeżenia, wybrany widok, restart KOReader po wymianie wtyczki |
| Błąd TLS | Czas urządzenia, CA bundle, zgodność LuaSec |
| Brak ikony | Obecność pliku w `public/`, wynik builda, HTTP odpowiedzi, cache przeglądarki |

Logi:
- Cloudflare → Worker `panel-kindle` → Observability;
- `npx wrangler tail panel-kindle`;
- KOReader: plik `crash.log` w instalacji czytnika;
- Sites: logi produkcyjne aplikacji Krainy Snów.

Przy udostępnianiu logów usuwać sekrety, cookies, JWT, prywatne linki i dane rodzinne.

Ważna obserwacja z wdrożenia:
- wklejanie do `Read-Host -AsSecureString` w używanym środowisku PowerShell zwracało pojedynczy znak;
- długość 1 nie dowodziła, że źródłowy sekret był błędny;
- poprawny zapis uzyskano przez odczyt schowka i przekazanie wartości na stdin `wrangler secret put`;
- należy sprawdzać długość/format, nigdy wypisywać sekretu;
- każda zmiana Service Tokena wymaga zgodnej pary ID/Secret oraz wskazania tokena w polityce Access.

### Potwierdzony stan i ograniczenia v1

Potwierdzone:
- logowanie WWW;
- baza panelu, pogoda i render PNG;
- odczyt BogFinanse;
- odczyt dwóch dzieci przez API gry i Worker panelu;
- nowy nagłówek mostu;
- aktywna domena `gry.bogaleccy.com`;
- lokalne testy zapisów, idempotencji i nagród.

Do końcowego odbioru:
- pełny cykl działania fizycznego Kindle po poprawieniu polityki Device;
- automatyczne odświeżanie, gesty i jeden kontrolowany zapis punktów;
- potwierdzenie buildu `npm run deploy` z Motion v1.1 i `apple-touch-icon.png` w `dist/public`;
- zgodność punktacji z konfiguracją gry: ostatni odczyt nadal zwracał higienę jednego dziecka jako 0 punktów;
- potwierdzenie podłączenia kalendarza po migracji, jeśli brak wydarzeń.

Ograniczenia:
- własna domena gry nadal korzysta z hostingu i bazy Sites;
- brak potwierdzonej automatyzacji Outlook → Google Calendar;
- zmiany kalendarza są widoczne po aktualizacji feedu i kolejnych odczytach cache;
- lokalne testy nie zastępują testu sprzętowego;
- nie wyłączać starej instalacji przed odbiorem i sprawdzeniem kopii danych.

### Plan v2

- Uzupełnić rzeczywistą konfigurację Power Automate/GAS/Sheets tylko po jej wdrożeniu: nazwy flow, kierunki, triggery, scope’y, deduplikacja i obsługa usunięć.
- Rozważyć migrację backendu gry z Sites do własnej infrastruktury z zachowaniem historii.
- Dodać jeden ekran stanu integracji i test końcowy urządzenia.
- Uporządkować wersjonowanie oraz instrukcję pakietu Kindle, w tym aktualne kierunki gestów.
- Ujednolicić Motion i ikony z centralnym Design Systemem.
- Zweryfikować kopie zapasowe i odtworzenie obu niezależnych baz.
- Zabezpieczyć prywatny adres kalendarza dodatkowym szyfrowaniem w spoczynku.
- Rozważyć dyskretną ścieżkę z widocznymi żetonami zamiast fiolki dla młodszych dzieci; nie zmieniać progów ani punktacji bez decyzji właściciela.
