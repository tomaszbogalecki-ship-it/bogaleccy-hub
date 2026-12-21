# BOGALECCY — MOTION SYSTEM & WYTYCZNE ANIMACJI (v1.1)

Jednolity język ruchu dla `bogaleccy.com` oraz wszystkich subdomen (`*.bogaleccy.com`).

## 1. Filozofia ruchu („Oddech i Przepływ”)
* **Spokój ponad fajerwerki:** organiczne, wyhamowane krzywe (`--ease-flow: cubic-bezier(0.22, 1, 0.36, 1)` i `--ease-spring: cubic-bezier(0.34, 1.45, 0.64, 1)`).
* **Szybki start (0,95–1,15 s):** maskuje ładowanie danych z bezpiecznikiem `maxWait` (`3500–4000 ms`).
* **Zero białego błysku (FOUC):** montowanie synchroniczne w `<body>` zaraz po `bog-theme-init.js` w `<head>`.
* **Dostępność:** pełne wsparcie `@media (prefers-reduced-motion: reduce)`.

## 2. Trzyaktowa choreografia wejścia
1. **Akt 1 (0–440 ms):** Rysowanie otwartego kręgu Enso (`pathLength="100"`) + poświata tła.
2. **Akt 2 (220–720 ms):** Przebudzenie myszy + indywidualny gest rekwizytu aplikacji.
3. **Akt 3 (520–1050 ms):** Wysunięcie dwukolorowego wordmarka `Bog...` z okna Enso; powyżej `820 ms` dyskretny puls 4 kropek rodziny (`● ● • •`); po `BogMotion.ready()` miękkie zejście i odsłonięcie treści `.bog-reveal`.

## 3. Kompletna tabela 8 presetów w `bog-motion.js` (v1.1)
| `app` | Rekwizyt | Gest w Akcie 2 |
| :--- | :--- | :--- |
| `hub` | Szałwiowy listek | Łagodne osiadanie i wieczna pętla kołysania |
| `finanse` | Moneta Rose → Champagne | Wlot krótkim łukiem + metaliczny połysk |
| `kindle` | Czytnik Kindle z zakładką | Miękkie uniesienie i ustawienie ekranu pod kątem czytania |
| `cytaty` | Karta cytatu z cudzysłowem | Delikatne wyłonienie karty i rozświetlenie cudzysłowu |
| `dom` | Szałwiowy domek | Wyrastanie od podstawy + zapalenie bursztynowego okienka |
| `dzieci` | Klocek + nutka | Sprężysty podskok klocka + uniesienie nutki |
| `zdjecia` | Ramka zdjęcia | Wyprostowanie kąta z lekkiego przechyłu |
| `warsztat` | Koło zębate | Precyzyjny obrót o 60° i wyhamowanie |

## 4. Podpięcie w dowolnej aplikacji `Bog*`
```html
<!-- W <head> po bog-theme-init.js i bog-tokens.css -->
<link rel="stylesheet" href="/brand/bog-motion.css" />
<script src="/brand/bog-motion.js"></script>

<!-- Jako pierwsze dziecko <body> -->
<div id="bog-splash-mount"></div>
<script>
  window.BogMotion && window.BogMotion.mount({
    app: 'kindle',
    prefix: 'Bog',
    suffix: 'Kindle',
    subtitle: 'Panel domowy',
    minDuration: 950,
    maxWait: 3500
  });
</script>
```
Po załadowaniu danych wywołaj w `.finally(...)`: `window.BogMotion && window.BogMotion.ready();`.
