# GOTOWE PROMPTY — EKOSYSTEM BOGALECCY (v1.1)

---

## Prompt 1 — Refaktor `C:\Bogaleccy_Hub\Finanse` (`BogFinanse`)

```text
Przeprowadzamy refaktor warstwy wizualnej repozytorium `C:\Bogaleccy_Hub\Finanse` (Cloudflare Workers + D1, front w `public/`), wdrażając oficjalny Design System `Bogaleccy v1.1` z repozytorium `C:\Bogaleccy_Hub\Hub\brand\`.

ŹRÓDŁA DO SKOPIOWANIA / UŻYCIA Z `C:\Bogaleccy_Hub\Hub\brand\`:
- `BRAND.md` (zasady wizualne)
- `bog-tokens.css` (tokeny `Spokój` / `Pro` + poświata `[data-app="finanse"]`)
- `bog-theme-init.js` (wspólny anti-FOUC z `fin_mode_v3` = `'calm'` / `'pro'`, ciasteczko `.bogaleccy.com` z `; Secure`, BEZ auto-przełączania na `pro` z trybu ciemnego systemu)
- `assets/mouse-finanse.svg` (smukła mysz z monetą Rose -> Champagne w otwartym kręgu Enso)
- `assets/mouse-master.svg` (do favikony i małych rozmiarów)

KONKRETNE WYMAGANIA REFAKTORU (BEZ NARUSZANIA LOGIKI BIZNESOWEJ, API D1 I ROUTINGU):
1. Skopiuj `bog-tokens.css`, `bog-theme-init.js`, `mouse-finanse.svg` i `mouse-master.svg` do `public/brand/` (lub `public/modules/brand/`). Podepnij `bog-theme-init.js` synchronicznie w `<head>` przed stylami oraz ustaw `<html lang="pl" data-app="finanse">`.
2. Jedno źródło motywu: zlikwiduj podwójny mechanizm `body.theme-pro` na rzecz `data-theme="calm"` / `data-theme="pro"` oraz `window.setBogTheme('calm' | 'pro')`.
   - Zachowaj w 100% dotychczasową logikę widoczności `.pro-only` i `.calm-only` (zaktualizuj selektory na `[data-theme="pro"]` / `[data-theme="calm"]`).
   - Zachowaj klucz `localStorage` `fin_mode_v3` z wartościami `'calm'` i `'pro'`.
   - Nazwy przełącznika pozostają: `Spokój` / `Pro`.
3. Zmapuj `public/styles.css`, `public/modules/roadmap/roadmap.css` i `public/modules/brand/brand.css` na zmienne z `bog-tokens.css`:
   - Wchodzimy w pełni w nową wspólną leśną bazę tła (`#F5F4F0` w `Spokój` / `#111614` w `Pro`) z ciepłą poświatą Rose/Champagne z `[data-app="finanse"]`.
4. Wykresy ECharts (KRYTYCZNE): zaktualizuj funkcję `chartColors()` w `public/app.js` (wykres Sankey) oraz w `public/modules/debts/freedom-chart.js` (wykres kredytów), tak aby dynamicznie odczytywała nowe tokeny z `getComputedStyle(document.documentElement)` zamiast starych hardcodowanych `#09090B` / `#F7F6F9`, i odświeżała wykresy po zdarzeniu `bog:theme-change`.
5. Logo, wordmark i Splash:
   - W `public/modules/brand/` świadomie zastąp dotychczasowy domek w Enso nowym wektorem `mouse-finanse.svg` wstrzykiwanym inline (żeby kolory automatycznie przełączały się między `Spokój` i `Pro`).
   - Zaktualizuj nagłówek na dwukolorowy wordmark `.bog-wordmark` (`Bog` w `--bog-prefix` + `Finanse` w `--ink-primary` + podtytuł widoku `.bog-screen-label`).
   - Zaktualizuj `public/icon.svg`, `manifest.webmanifest` oraz dynamiczny `<meta name="theme-color">`.
   - W obecnym splashu podmień sygnet na `mouse-finanse.svg` i zostaw czysty punkt zaczepienia (docelową rozbudowaną animację wejścia zrobimy w kolejnym kroku).

Zanim zmodyfikujesz pliki, wypisz plan zmian dla repozytorium `C:\Bogaleccy_Hub\Finanse` i wskaż ewentualne konflikty z istniejącymi klasami CSS.
```

---

## Prompt 2 — Start nowej subdomeny (`BogDom`, `BogDzieci`, `BogZdjęcia`, `BogWarsztat`)

```text
Tworzymy nową aplikację w rodzinnym ekosystemie `bogaleccy.com`:
- Nazwa aplikacji: Bog[NAZWA]
- Subdomena: [nazwa].bogaleccy.com
- Cel aplikacji: [1–2 zdania co ma robić]

Załączam nasz oficjalny pakiet marki (`brand/BRAND.md`, `brand/bog-tokens.css`, `brand/bog-theme-init.js`) oraz wektor `mouse-[nazwa].svg`.

WYMAGANIA BEZWZGLĘDNE:
1. Trzymaj się w 100% reguł z `BRAND.md` (Apple Liquid Glass + Leśny Zen, anty-wzorce, typografia, Tone of Voice).
2. Korzystaj wyłącznie ze zmiennych z `bog-tokens.css` (tryby wyłącznie `Spokój` / `Pro`, czyli `data-theme="calm"` / `data-theme="pro"`).
3. Podepnij `bog-theme-init.js` w `<head>` — wspólny przełącznik `Spokój` / `Pro` przez ciasteczko `.bogaleccy.com`, bez auto-dark z systemu.
4. Wstrzyknij `mouse-[nazwa].svg` inline w nagłówku (otwarcie Enso skierowane na `Bog`), zastosuj `.bog-wordmark` i `.bog-screen-label`.
5. Projektuj mobile-first pod iPhone PWA (`44×44 px` touch targets, `safe-area-inset`, dynamiczny `theme-color`).
```

---

## Prompt 3 — Nowa odsłona myszy (czat graficzny)

```text
Załączam naszą Mysz Wzorcową (`mouse-master.png`).
Stwórz na jej podstawie nowy wariant logo dla aplikacji rodzinnej Bog[NAZWA].
- Zachowaj identyczną smukłą sylwetkę myszy, jednolitą grubą kreskę monoline (#243B33), bursztynowe oko (#C89B7B), neutralny pyszczek BEZ uśmiechu oraz otwarty krąg Enso (~275°, otwarcie w prawo 1:30–4:15).
- Dodaj wyłącznie JEDEN minimalistyczny rekwizyt w przednich łapkach w prawym otwarciu kręgu: [OPIS REKWIZYTU].
- Płaska grafika wektorowa na przezroczystym tle, bez żadnego tekstu, czytelna przy 32×32 px.
```
---

## Dodatek do Promptu 2 — Wspólny system animacji (`bog-motion`)

W każdej nowej podaplikacji (`BogDom`, `BogDzieci`, `BogZdjęcia`, `BogWarsztat`):
1. Skopiuj `brand/bog-motion.css` i `brand/bog-motion.js` oraz przeczytaj `brand/MOTION.md`.
2. Podepnij oba pliki w `<head>` po `bog-tokens.css`, a na początku `<body>` wywołaj `BogMotion.mount({ app: '[nazwa]', prefix: 'Bog', suffix: '[Nazwa]', subtitle: '[Podtytuł]' })`.
3. Po załadowaniu danych wywołaj `BogMotion.ready()`.
