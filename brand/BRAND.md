# BOGALECCY — RODZINNY DESIGN SYSTEM & BRANDBOOK (v1.1)

Kompletna specyfikacja wizualna, architektoniczna i językowa dla prywatnego ekosystemu aplikacji rodzinnych `bogaleccy.com` oraz wszystkich subdomen (`*.bogaleccy.com`).

---

## 1. DNA i filozofia marki

* **Właściciel ekosystemu:** Rodzina Bogaleccy (2+2, domowy akcent: *Miszonki*).
* **Hasła przewodnie:** Alan Watts · filozofia codzienności (*wu wei* — działanie bez wysiłku) · duchowość · natura · las · minimalizm · spokój.
* **Kierunek estetyczny:** **Apple iOS Liquid Glass + Leśny Zen** — ciepły, organiczny minimalizm premium, matowe szkło, dużo oddechu, łagodne poświaty i naturalna paleta lasu o świcie i o zmroku.
* **Zasada równowagi pokoleniowej:** Estetyka jest **dojrzała i wyrafinowana** (jak natywne aplikacje Apple), ale **ciepła i przyjemna dla dzieci** dzięki organicznemu ruchowi, ciepłym akcentom i subtelnym „mysim” smaczkom.

---

## 2. Architektura nazw, wordmark i docelowa lista aplikacji

Wszystkie produkty w ekosystemie korzystają z jednolitego dwukolorowego zapisu **prefiks rodziny + kontekst aplikacji**:

* **Marka matka (Hub):** `Bog` + `aleccy` (`bogaleccy.com`) — podtytuł: `Rodzinna polana aplikacji`
* **Krąg 1 — DOM:**
  * `Bog` + `Finanse` (`finanse.bogaleccy.com`) — aktywna, domowy budżet, przepływy, cele
  * `Bog` + `Dom` (`dom.bogaleccy.com`) — w planach, plan dnia, domowe sprawy, zakupy
  * `Bog` + `Zdjęcia` (`zdjecia.bogaleccy.com`) — w planach, rodzinne wspomnienia i podróże
* **Krąg 2 — DLA DZIECI:**
  * `Bog` + `Dzieci` (`dzieci.bogaleccy.com`) — w planach, gry, muzyka, zabawy dla chłopaków
* **Krąg 3 — TOMASZ:**
  * `Bog` + `Warsztat` (`warsztat.bogaleccy.com`) — w planach, prywatne projekty, narzędzia i eksperymenty

### Reguła zapisu wordmarka (HTML/CSS)
* `Bog` zawsze w kolorze **Rodzinnego Różu** (`--bog-prefix`: `#C96F74` w `Spokój`, `#F2A2A4` w `Pro`).
* Drugi człon (`aleccy`, `Finanse`, `Dom`, `Zdjęcia`, `Dzieci`, `Warsztat`) zawsze w kolorze **Tusz główny** (`--ink-primary`: `#1C2320` / `#F2F4F2`).
* Brak spacji między członami, waga `700`, ciasny tracking `-0.03em`.
* Nazwa bieżącego widoku (np. `Start`, `Przepływ`, `Plan dnia`) umieszczana bezpośrednio pod nazwą aplikacji w klasie `.bog-screen-label`.

```html
<div class="bog-header-brand">
  <span class="bog-wordmark">
    <span class="bog-prefix">Bog</span><span class="bog-suffix">Finanse</span>
  </span>
  <span class="bog-screen-label">Start</span>
</div>
```

---

## 3. System znaku: Mysz Wzorcowa w kręgu Enso (wektory SVG)

### Anatomia Myszy Wzorcowej (`mouse-master.svg`)
* **Sylwetka:** Smukła, wyprostowana mysz siedząca z profilu, zwrócona w **prawo**. Spokojny, neutralny pyszczek — **bez linii uśmiechu**.
* **Ogon = otwarty krąg Enso:** Ogon płynnie zatacza ok. **275–280°**, zostawiając **szerokie okno po prawej stronie** (`1:30–4:15`) otwarte bezpośrednio na napis `Bog...`.
* **Sterowanie kolorami (krytyczne pod tryb `Pro`):** W UI używamy **wyłącznie czystych wektorów `.svg` wstrzykiwanych inline** (sterowanych zmiennymi CSS `--brand-pine`, `--accent-amber`, `--accent-rose`, `--brand-sage`). Statyczne pliki `.png` służą wyłącznie jako referencje i źródła pod `apple-touch-icon.png`.
* **Podział na Hubie:** Duże logo Hero = `mouse-hub.svg` (medytacyjna z delikatnie kołyszącym się listkiem `.bog-leaf-sway`); mały nagłówek i favikona = `mouse-master.svg`.

### Zestaw 7 oficjalnych sygnetów SVG

| Aplikacja | Plik SVG | Rekwizyt w prawym oknie Enso | Główny akcent |
| :--- | :--- | :--- | :--- |
| **Baza / Mały header / Favicon** | `mouse-master.svg` | Brak (czysta sylwetka) | Sosna `#243B33` + Bursztyn `#C89B7B` |
| **Bogaleccy (Hub Hero)** | `mouse-hub.svg` | Przymknięte oko + kołyszący się listek | Sosna `#243B33` + Szałwia `#7B9485` |
| **BogFinanse** | `mouse-finanse.svg` | Gładka moneta Rose → Champagne | Róż `#D98A8C` → Szampan `#C89B7B` |
| **BogDom** | `mouse-dom.svg` | Szałwiowy domek z bursztynowym okienkiem | Szałwia `#7B9485` + Bursztyn `#E8C690` |
| **BogZdjęcia** | `mouse-zdjecia.svg` | Minimalistyczna ramka zdjęcia ze słońcem | Błękit `#6B94A8` + Bursztyn `#E8C690` |
| **BogDzieci** | `mouse-dzieci.svg` | Drewniany klocek + pojedyncza nutka | Bursztyn `#C89B7B` + Kora `#E8C690` |
| **BogWarsztat** | `mouse-warsztat.svg` | Minimalistyczne 6-zębne koło zębate | Łupek `#64748B` + Bursztyn `#E8C690` |

---

## 4. Dualizm trybów: wyłącznie `Spokój` (`calm`) i `Pro` (`pro`)

W całym ekosystemie (`bogaleccy.com` i wszystkich subdomenach `*.bogaleccy.com`) przełącznik trybu nazywa się wyłącznie **`Spokój`** / **`Pro`**:
* **`Spokój` (`data-theme="calm"`, wartość `fin_mode_v3 = "calm"`):** Domyślny, jasny widok codzienny na ciepłej leśnej mgle (`#F5F4F0`). Zawsze aktywny przy pierwszej wizycie.
* **`Pro` (`data-theme="pro"`, wartość `fin_mode_v3 = "pro"`):** Ciemny widok pogłębiony/analityczny w barwach głębokiego boru (`#111614`). W `BogFinanse` dodatkowo odsłania moduły `.pro-only`; w prostszych aplikacjach pełni rolę ciemnego wariantu wizualnego.
* **ZASADA BEZWZGLĘDNA:** `bog-theme-init.js` **NIGDY** nie przełącza automatycznie na `pro` na podstawie `prefers-color-scheme: dark`. Domyślny stan przy braku zapisanego wyboru to zawsze `calm`, a zmiana następuje wyłącznie po świadomym kliknięciu użytkownika.
* Synchronizacja między subdomenami odbywa się przez ciasteczko `bog_theme` ustawione na `Domain=.bogaleccy.com; SameSite=Lax` (z flagą `; Secure` na HTTPS) oraz `localStorage` (`fin_mode_v3` i `bog_theme`).

### Paleta barw ekosystemu

| Rola | Token CSS | `Spokój` (`calm`) | `Pro` (`pro`) | Zastosowanie |
| :--- | :--- | :--- | :--- | :--- |
| **Tło główne** | `--bg-canvas` | `#F5F4F0` | `#111614` | Poranna mgła vs głęboki bór |
| **Karta (solid)** | `--bg-surface-solid` | `#FFFFFF` | `#1A221F` | Baza kart, modale, ikony |
| **Karta (szkło)** | `--bg-glass` | `rgba(255, 255, 255, 0.78)` | `rgba(26, 34, 31, 0.76)` | Karty Liquid Glass (`blur(20px)`) |
| **Obramowanie** | `--border-subtle` | `rgba(36, 59, 51, 0.09)` | `rgba(242, 244, 242, 0.10)` | Kontury kart i pigułek |
| **Tusz główny** | `--ink-primary` | `#1C2320` | `#F2F4F2` | Nagłówki, kwoty, suffix `Bog...` |
| **Tekst pomocniczy** | `--ink-muted` | `#5C6B64` | `#93A39B` | Etykiety, podtytuły, opisy |
| **Sosna (kontur logo)** | `--brand-pine` | `#243B33` | `#A7C0B3` | Kontur Myszy Wzorcowej |
| **Mech** | `--brand-moss` | `#5C7366` | `#7E9A8B` | Sekcje, akcenty natury |
| **Szałwia** | `--brand-sage` | `#7B9485` | `#8CA898` | Listek, domek, stany neutralne |
| **Róż (prefiks `Bog`)** | `--bog-prefix` | `#C96F74` | `#F2A2A4` | Prefiks `Bog`, akcent rodzinny |
| **Róż gradientowy** | `--accent-rose` | `#D98A8C` | `#F2A2A4` | Gradienty kapsułek i monety |
| **Bursztyn / Szampan** | `--accent-amber` | `#C89B7B` *(tekst `#B5825E`)* | `#E8C690` | Oko myszy, cele, zapas |

* **Poświata `BogFinanse` (`data-app="finanse"`):** Zachowuje wspólną bazę tła `#F5F4F0` / `#111614` i nakłada ciepły górny odblask Rose → Champagne.
* **Barwy semantyczne (wyłącznie funkcjonalne):** Informacja/Podróże `#3B82F6` / `#60A5FA` · Sukces `#3D7A5E` / `#5CA984` · Ostrzeżenie `#C88A4B` / `#E5B378` · Błąd `#DC4C4C` / `#F87171` (nigdy w logo).

---

## 5. Architektura koncentryczna Huba (`bogaleccy.com`)

* **Desktop (`≥ 960 px`):** Wycinek koła (koncentryczne łuki promieniujące z lewej strony). Po lewej kotwica z Hero (`mouse-hub.svg` + `Bogaleccy` + myśl dnia), na prawo trzy koncentryczne kręgi z matowego szkła (`DOM`, `DLA DZIECI`, `TOMASZ`).
* **Mobile (`< 960 px`):** Przepływowa kontynuacja tego samego układu — od wyśrodkowanego Hero w dół przechodzimy przez zaokrąglone pasma koncentryczne w dokładnie tych samych odcieniach co kręgi desktopowe.
* **Paginacja kręgów (`> 3` aplikacje):** Każdy krąg eksponuje maksymalnie **3 aplikacje naraz**. Gdy grupa w `apps.json` ma więcej niż 3 pozycje, automatycznie włączają się szklane **strzałki przełączania**, kropki stron oraz obsługa **gestu swipe (lewo/prawo)** i klawiszy strzałek.

---

## 6. Typografia, Ruch, PWA i Anty-wzorce

* **Font UI:** `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", system-ui, sans-serif`. Kwoty i liczniki zawsze z `font-variant-numeric: tabular-nums`.
* **Font refleksyjny:** `"Newsreader", "Lora", Georgia, serif` (kursywa) wyłącznie na cytaty/myśli dnia.
* **Ikonografia UI:** Lucide Icons (`stroke-width: 1.9–2.1`, `stroke-linecap="round"`).
* **Ruch:** Krzywa główna `cubic-bezier(0.22, 1, 0.36, 1)`, sprężysta `cubic-bezier(0.34, 1.45, 0.64, 1)`, kołysanie listka `5.2s ease-in-out infinite`, respektowanie `prefers-reduced-motion`.
* **PWA iOS:** `apple-touch-icon.png` (`180×180`, pełne tło `#F5F4F0` lub `#111614`, 20% marginesu), adaptacyjne `icon.svg`, dynamiczne `<meta name="theme-color">`, touch targets min. `44×44 px`, `env(safe-area-inset-*)`.
* **Twarde zakazy:** ZERO czystej czerni `#000000`, ZERO bankowych klisz (świnki, banknoty, neonowa zieleń, krypto), ZERO kreskówkowego uśmiechu na myszy, ZERO białego błysku (FOUC), ZERO automatycznego przełączania w `Pro` z trybu ciemnego systemu.
