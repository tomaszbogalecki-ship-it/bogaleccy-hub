# BOGALECCY — RODZINNY DESIGN SYSTEM & BRANDBOOK (v1.2)

Kompletna specyfikacja wizualna, architektoniczna, ruchowa i bezpieczeństwa dla prywatnego ekosystemu aplikacji rodzinnych `bogaleccy.com` oraz wszystkich subdomen (`*.bogaleccy.com`).

---

## 1. DNA i filozofia marki

* **Właściciel ekosystemu:** Rodzina Bogaleccy (2+2, domowy akcent: *Miszonki*).
* **Hasła przewodnie:** Alan Watts · filozofia codzienności (*wu wei*) · natura · las · minimalizm · spokój.
* **Kierunek estetyczny:** **Apple iOS Liquid Glass + Leśny Zen** — dojrzały, ciepły minimalizm premium z przyjaznymi, dyskretnymi „mysimi” smaczkami dla dzieci.

---

## 2. Architektura nazw, wordmark i aktualna mapa ekosystemu

Wszystkie aplikacje korzystają z jednolitego dwukolorowego zapisu **prefiks rodziny (`Bog` w `--bog-prefix`) + kontekst (`--ink-primary`)**, bez spacji, waga `700`, tracking `-0.03em`.

* **Marka matka (Hub):** `Bogaleccy` (`bogaleccy.com`) — publiczny launcher, bez wrażliwych danych.
* **Krąg 1 — DOM:**
  * `BogFinanse` (`https://finanse.bogaleccy.com`) — **aktywna**, `access: "private"`, `mouse-finanse.svg`
  * `BogKindle` (`https://panelkindle.bogaleccy.com/`) — **aktywna**, `access: "private"`, `mouse-kindle.svg`
  * `BogCytaty` *(link wkrótce)* — `access: "public"`, `mouse-cytaty.svg`
  * `BogDom` *(w planach)* — `access: "private"`, `mouse-dom.svg`
  * `BogZdjęcia` *(w planach)* — `access: "private"`, `mouse-zdjecia.svg`
* **Krąg 2 — DLA DZIECI:**
  * `BogDzieci` *(w planach)* — `access: "public"`, `mouse-dzieci.svg`
* **Krąg 3 — TOMASZ:**
  * `BogWarsztat` *(w planach)* — `access: "private"`, `mouse-warsztat.svg`

---

## 3. System znaku: 9 oficjalnych wektorów SVG (`brand/assets/`)

Smukła mysz z profilu w prawo, **bez uśmiechu** (wyjątek: medytacyjna `mouse-hub`), otwarty krąg Enso (~280°, okno w prawo `1:30–4:15` skierowane na prefiks `Bog`). W UI używamy wyłącznie **SVG wstrzykiwanych inline** (kolory z `var(--brand-pine)`, `var(--accent-amber)` itd.).

| Plik SVG | Zastosowanie | Rekwizyt w oknie Enso |
| :--- | :--- | :--- |
| `mouse-master.svg` | Mały nagłówek, baza systemu | Brak (czysta sylwetka) |
| `mouse-hub.svg` | Duże logo Hero na Hubie | Przymknięte oko + kołyszący się listek |
| `mouse-finanse.svg` | `BogFinanse` | Moneta Rose → Champagne |
| `mouse-kindle.svg` | `BogKindle` | Czytnik e-booków z bursztynową zakładką |
| `mouse-cytaty.svg` | `BogCytaty` | Karta cytatu z bursztynowym cudzysłowem |
| `mouse-dom.svg` | `BogDom` | Szałwiowy domek z bursztynowym okienkiem |
| `mouse-zdjecia.svg` | `BogZdjęcia` | Minimalistyczna ramka zdjęcia ze słońcem |
| `mouse-dzieci.svg` | `BogDzieci` | Drewniany klocek + pojedyncza nutka |
| `mouse-warsztat.svg` | `BogWarsztat` | 6-zębne koło zębate |

---

## 4. Tryby `Spokój` (`calm`) i `Pro` (`pro`)

* W całym ekosystemie przełącznik nazywa się wyłącznie **`Spokój`** (`data-theme="calm"`) / **`Pro`** (`data-theme="pro"`).
* **Twarda zasada:** `bog-theme-init.js` **NIGDY** nie włącza `pro` automatycznie z `prefers-color-scheme: dark`. Domyślny stan przy braku zapisanego wyboru to zawsze `calm`.
* Synchronizacja między subdomenami: ciasteczko `bog_theme` na `domain=.bogaleccy.com; SameSite=Lax; Secure` + `localStorage` (`bog_theme` i `fin_mode_v3`).
* Paleta bazowa: `Spokój` `#F5F4F0` / karty szkło `rgba(255,255,255,0.78)` / sosna `#243B33` / róż `#C96F74` / bursztyn `#C89B7B`; `Pro` `#111614` / karty szkło `rgba(26,34,31,0.76)` / sosna `#A7C0B3` / róż `#F2A2A4` / bursztyn `#E8C690`.

---

## 5. Favikony, ikony iOS i animacje (ZASADY KRYTYCZNE)

1. **Samodzielne `icon.svg` (ZAKAZ używania `mouse-*.svg` jako favikony):** Przeglądarki NIE dziedziczą zmiennych CSS `var(--brand-pine)` w plikach podpiętych przez `<link rel="icon">`. Każda aplikacja MUSI mieć własne, samodzielne `icon.svg` z wbudowanym blokiem `<style>` (sztywne HEX `#243B33` / `#C89B7B` oraz `@media (prefers-color-scheme: dark)` z `#A7C0B3` / `#E8C690`) i lekko pogrubioną kreską (`4.5–5.2`).
2. **iOS `apple-touch-icon.png`:** Kwadrat `180×180 px` na pełnym, nieprzezroczystym tle `#F5F4F0` (bez własnych zaokrągleń rogów, ok. 22% bezpiecznego marginesu). Podpięty przez `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`.
3. **Dynamiczny `<meta name="theme-color">`:** Aktualizowany przez `bog-theme-init.js` (`#F5F4F0` dla `Spokój`, `#111614` dla `Pro`).
4. **System ruchu (`MOTION.md`):** Wszystkie aplikacje korzystają ze wspólnego silnika `bog-motion.css` + `bog-motion.js` (0 ms start, presety: `hub`, `finanse`, `kindle`, `cytaty`, `dom`, `dzieci`, `zdjecia`, `warsztat`).

---

## 6. Bezpieczeństwo i checklista nowej subdomeny

Hub (`bogaleccy.com`) jest otwarty publicznie. Oznaczenie na kafelkach steruje pole `access` w `Hub/apps.json`:
* `access: "private"` → szklana mini-kłódka w prawym górnym rogu kafelka.
* `access: "public"` → czysta szałwiowa kropka aktywności.

### Checklista wdrożenia nowej prywatnej subdomeny (`*.bogaleccy.com`):
1. **Cloudflare Access:** aplikacja Self-hosted na docelową subdomenę z istniejącą polityką **`Only Tomasz i natka`** (opcjonalnie osobna aplikacja Bypass na `/icon.svg`, jeśli favikona ma być widoczna przed zalogowaniem).
2. **Blokada tylnych drzwi Workera:** w `wrangler.jsonc` / `wrangler.toml` obowiązkowo `"workers_dev": false` oraz `"preview_urls": false`.
3. **Sekrety:** klucze API i tajne ścieżki wyłącznie przez `wrangler secret put` (nigdy w kodzie repo).
4. **Zasoby marki:** `bog-tokens.css`, `bog-theme-init.js`, `bog-motion.css`, `bog-motion.js`, samodzielne `icon.svg`, `apple-touch-icon.png` (`180×180`), wpis w `Hub/apps.json`.
5. **Specjalny wyjątek e-ink (Kindle):** panel WWW (`/`) używa pełnego Liquid Glass; endpoint renderujący ekran dla czytnika pozostaje czysto czarno-biały (`#FFFFFF` / `#000000`) bez rozmyć i animacji.

---

## 7. Anty-wzorce (ZAKAZ)
* ZERO czystej czerni `#000000` w UI WWW (wyjątek: widok e-ink Kindle), ZERO bankowych/krypto klisz, ZERO kreskówkowego uśmiechu na myszy, ZERO białego błysku (FOUC), ZERO automatycznego przełączania w `Pro` z trybu nocnego systemu, ZERO zmiennych `var(...)` w `icon.svg`.
