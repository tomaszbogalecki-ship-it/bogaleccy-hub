# GOTOWE PROMPTY — EKOSYSTEM BOGALECCY (v1.3)

---

## Prompt 1 — Uniwersalny start nowej subdomeny (`Bog*`) dla Gemini, ChatGPT i Claude

Wypełnij tylko 3 pierwsze linijki. Jeśli AI ma dostęp do GitHuba (np. ChatGPT), samo odczyta pliki z `tomaszbogalecki-ship-it/bogaleccy-hub`. Jeśli nie ma dostępu (np. nowy czat Gemini), zwróci jedną komendę PowerShell kopiującą wszystkie 3 pliki prosto do schowka Windows (`Ctrl+V`).

```text
Budujemy nową aplikację w moim rodzinnym ekosystemie `bogaleccy.com`:
- Nazwa i subdomena: Bog[NAZWA] (`[subdomena].bogaleccy.com`)
- Dostęp: [public / private — polityka Cloudflare Access "Only Tomasz i natka"]
- Cel: [1–2 zdania co aplikacja ma robić]

=== INSTRUKCJA POBRANIA KONTEKSTU (WYKONAJ NAJPIERW) ===
Wszystkie zasady architektury, wyglądu i animacji znajdują się w moim centralnym repozytorium GitHub `tomaszbogalecki-ship-it/bogaleccy-hub` (lokalnie: `C:\Bogaleccy_Hub\Hub\`) w 3 plikach:
1. `docs/CONTEXT-PACK.md`
2. `brand/BRAND.md`
3. `brand/MOTION.md`

- JEŚLI MASZ DOSTĘP DO REPOZYTORIUM GITHUB (lub załączyłem te pliki): odczytaj je teraz bezpośrednio (w razie potrzeby zajrzyj też do `docs/ARCHITECTURE.md`) i przejdź od razu do ETAPU 2.
- JEŚLI NIE MASZ DOSTĘPU DO REPOZYTORIUM (np. nowy czat bez integracji z GitHub): NIE projektuj jeszcze aplikacji i NIE zgaduj naszych zasad. W tej pierwszej odpowiedzi zwróć WYŁĄCZNIE krótką komendę PowerShell (jedna linia/blok z `Get-Content -Encoding UTF8 -Raw` oraz `| Set-Clipboard`), która odczyta powyższe 3 pliki z `C:\Bogaleccy_Hub\Hub\`, doda przed każdym nagłówek z nazwą pliku i skopiuje całość prosto do mojego schowka Windows. Po moim `Ctrl+V` przejdź do ETAPU 2.

=== ETAP 2 (PO WCZYTANIU KONTEKSTU) ===
1. Zaproponuj prostą architekturę w 100% zgodną z `CONTEXT-PACK.md`, `BRAND.md` i `MOTION.md` (Cloudflare Workers, `workers_dev: false` i `preview_urls: false` dla subdomen prywatnych, tryby wyłącznie `Spokój/Pro` bez auto-dark, silnik `BogMotion`, samodzielne `icon.svg` bez `var(...)`, `apple-touch-icon.png`).
2. Pokaż plan plików do utworzenia przed generowaniem kodu, a wszystkie skrypty wdrożeniowe podawaj jako bezpieczne, podzielone komendy PowerShell (UTF-8 bez BOM; sekrety przez schowek do `wrangler secret put`).
3. Na zakończenie prac przygotuj gotowy plik `docs/apps/[nazwa].md` w naszym standardowym układzie 7 sekcji, abym mógł go zapisać w centralnym repo `bogaleccy-hub`.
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
