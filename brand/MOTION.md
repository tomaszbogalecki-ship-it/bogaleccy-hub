# BOGALECCY — MOTION SYSTEM & WYTYCZNE ANIMACJI (v1.0)

Jednolity język ruchu dla `bogaleccy.com` oraz wszystkich subdomen (`*.bogaleccy.com`).

## 1. Filozofia ruchu („Oddech i Przepływ”)
* **Spokój ponad fajerwerki:** Ruch ma być organiczny, miękki i wyhamowany (jak w natywnych aplikacjach Apple). Zero gwałtownych skoków, migotania czy efektów rodem z reklam.
* **Szybki start (0,95–1,15 s):** Animacja startowa maskuje realne ładowanie danych (`/apps.json`, `/api/dashboard`). Zawsze posiada bezpiecznik `maxWait` (domyślnie `3500–4000 ms`), żeby nigdy nie zablokować interfejsu.
* **Zero białego błysku (FOUC):** `bog-motion.js` montuje się synchronicznie na początku `<body>` (po `bog-theme-init.js` w `<head>`), korzystając od 0 ms z `var(--bg-canvas)` dla `Spokój` (`#F5F4F0`) i `Pro` (`#111614`).
* **Dostępność:** Każda animacja automatycznie redukuje się przy `@media (prefers-reduced-motion: reduce)`.

## 2. Standardowe krzywe i czasy (z `bog-tokens.css`)
* `--ease-flow`: `cubic-bezier(0.22, 1, 0.36, 1)` — rysowanie Enso, wyjścia kart, zmiana motywu.
* `--ease-spring`: `cubic-bezier(0.34, 1.45, 0.64, 1)` — lekkie wejścia rekwizytów i mikro-interakcje.
* Tap / przycisk: `110–180 ms` · Karty / przejścia: `300–380 ms` · Splash: `950–1150 ms` · Pętla oddechowa (listek): `5.2 s`.

## 3. Trzyaktowa choreografia wejścia (Splash Screen)
1. **Akt 1 (0–440 ms):** Rysowanie otwartego kręgu Enso (`stroke-dashoffset` na `pathLength="100"`) + delikatna poświata tła.
2. **Akt 2 (220–720 ms):** Miękkie wyłonienie sylwetki myszy + indywidualny gest jednego rekwizytu aplikacji.
3. **Akt 3 (520–1050 ms):** Wysunięcie dwukolorowego wordmarka `Bog...` z prawego okna Enso. Jeśli dane ładują się dłużej niż `900 ms`, płynnie pojawia się subtelny puls 4 kropek rodziny (`● ● • •`). Po `BogMotion.ready()` następuje miękkie wyjście (`scale(1.025)` + `opacity: 0`) i kaskadowe odsłonięcie treści (`.bog-reveal`).

## 4. Tabela presetów aplikacji (obecne i przyszłe)
| Aplikacja (`app`) | Rekwizyt | Charakter gestu w Akcie 2 |
| :--- | :--- | :--- |
| `hub` | Szałwiowy listek | Łagodne opadnięcie i wejście w spokojną pętlę kołysania |
| `finanse` | Moneta Rose → Champagne | Wlot krótkim łukiem w łapki + miękki połysk po monecie |
| `dom` | Szałwiowy domek | Wyrastanie od podstawy + rozświetlenie bursztynowego okienka |
| `dzieci` | Klocek + nutka | Sprężysty podskok klocka + uniesienie nutki w górę |
| `zdjecia` | Ramka zdjęcia | Delikatne wyprostowanie kąta + krótki błysk światła |
| `warsztat` | Koło zębate | Precyzyjny obrót o 60° i gładkie wyhamowanie |

## 5. Jak podpiąć system w dowolnej aplikacji `Bog*`
1. W `<head>` (po `bog-theme-init.js` i `bog-tokens.css`):
   ```html
   <link rel="stylesheet" href="/brand/bog-motion.css" />
   <script src="/brand/bog-motion.js"></script>
   ```
2. Jako pierwsze dziecko `<body>`:
   ```html
   <div id="bog-splash-mount"></div>
   <script>
     window.BogMotion && window.BogMotion.mount({
       app: 'finanse',
       prefix: 'Bog',
       suffix: 'Finanse',
       subtitle: 'Domowe finanse',
       minDuration: 1000,
       maxWait: 4000
     });
   </script>
   ```
3. Po załadowaniu danych w `app.js`:
   ```javascript
   window.BogMotion && window.BogMotion.ready();
   ```
4. Na dowolnych sekcjach/kartach dodaj klasę `.bog-reveal` (z opcjonalnym `--reveal-delay: 80ms`) oraz `.bog-pressable` na elementach klikalnych.
