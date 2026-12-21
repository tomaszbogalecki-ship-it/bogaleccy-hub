# GOTOWE PROMPTY — EKOSYSTEM BOGALECCY (v1.2)

---

## Prompt 1 — Start nowej subdomeny (`BogCytaty`, `BogDom`, `BogDzieci`, `BogZdjęcia`, `BogWarsztat`...)

```text
Tworzymy nową aplikację w rodzinnym ekosystemie `bogaleccy.com`:
- Nazwa aplikacji: Bog[NAZWA]
- Subdomena: [nazwa].bogaleccy.com
- Dostęp: [PRYWATNA — Cloudflare Access "Only Tomasz i natka" / PUBLICZNA — otwarta]
- Cel aplikacji: [1–2 zdania co ma robić]

Załączam oficjalny pakiet marki z `C:\Bogaleccy_Hub\Hub\brand\` (`BRAND.md`, `MOTION.md`, `bog-tokens.css`, `bog-theme-init.js`, `bog-motion.css`, `bog-motion.js`) oraz wektor `mouse-[nazwa].svg`.

WYMAGANIA BEZWZGLĘDNE:
1. DESIGN SYSTEM: W 100% stosuj `BRAND.md` (Apple Liquid Glass + Leśny Zen, wyłącznie zmienne z `bog-tokens.css`, anty-wzorce, mobile-first iPhone PWA z `44×44 px` i `safe-area-inset`).
2. MOTYW (`Spokój` / `Pro`): Podepnij synchronicznie `/brand/bog-theme-init.js` w `<head>` przed stylami. Używaj wyłącznie `data-theme="calm"` / `data-theme="pro"` i `window.setBogTheme('calm' | 'pro')` (bez auto-dark z systemu).
3. ANIMACJA WEJŚCIA: Podepnij `/brand/bog-motion.css` i `/brand/bog-motion.js`. Na starcie `<body>` wywołaj `BogMotion.mount({ app: '[nazwa]', prefix: 'Bog', suffix: '[Nazwa]', subtitle: '[Podtytuł]' })`, a po załadowaniu danych wywołaj `BogMotion.ready()` w `.finally()`.
4. NAGŁÓWEK: Wstrzyknij `mouse-[nazwa].svg` inline (otwarcie Enso skierowane na `Bog`), zastosuj dwukolorowy `.bog-wordmark`, `.bog-screen-label` i dyskretny link powrotu na `[https://bogaleccy.com](https://bogaleccy.com)`.
5. FAVIKONA I IKONA iOS (KRYTYCZNE):
   - Wygeneruj osobne, samodzielne `icon.svg` z wbudowanym `<style>` i `@media (prefers-color-scheme: dark)` (NIGDY nie podpinaj `mouse-*.svg` z `var(...)` jako favikony). Podepnij `<link rel="icon" type="image/svg+xml" href="/icon.svg?v=1" />`.
   - Podepnij `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`, `manifest.webmanifest` oraz dynamiczny `<meta name="theme-color">`.
6. BEZPIECZEŃSTWO CLOUDFLARE (dla subdomen prywatnych):
   - W `wrangler.jsonc` / `wrangler.toml` obowiązkowo ustaw `"workers_dev": false` i `"preview_urls": false`.
   - Żadnych sekretów w repo — wyłącznie zmienne/sekrety Workera.
```

---

## Prompt 2 — Nowa odsłona myszy (czat graficzny)

```text
Załączam naszą Mysz Wzorcową (`mouse-master.png`).
Stwórz na jej podstawie nowy wariant logo dla aplikacji rodzinnej Bog[NAZWA].
- Zachowaj identyczną smukłą sylwetkę myszy, jednolitą grubą kreskę monoline (#243B33), bursztynowe oko (#C89B7B), neutralny pyszczek BEZ uśmiechu oraz otwarty krąg Enso (~280°, otwarcie w prawo 1:30–4:15).
- Dodaj wyłącznie JEDEN minimalistyczny rekwizyt trzymany w przednich łapkach w prawym otwarciu kręgu: [OPIS REKWIZYTU].
- Płaska grafika wektorowa na przezroczystym tle, bez żadnego tekstu, czytelna przy 32×32 px.
```
