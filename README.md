# bogaleccy.com — Hub projektów

Centralny katalog projektów na domenie głównej `bogaleccy.com` (hostowany na **Cloudflare Pages**, auto-deploy po każdym `git push` na branch `main`).

## Jak dodać nowy projekt (instrukcja dla dowolnego czatu AI)

Każdy projekt działa na własnej subdomenie (`<nazwa>.bogaleccy.com`) w swoim osobnym repozytorium. Aby dodać jego kafelek na stronie głównej `bogaleccy.com`, dopisz jeden obiekt do tablicy `apps` w pliku `apps.json`:

~~~json
{
  "id": "unikalne-id",
  "name": "Nazwa projektu",
  "subtitle": "Krótki opis w 1 zdaniu",
  "url": "https://subdomena.bogaleccy.com",
  "category": "Dom | Gry | Narzędzia | Inne",
  "icon": "wallet | sparkles | gamepad | layout | calendar | compass | cpu | folder",
  "accent": "champagne | blue | rose | emerald | violet | slate",
  "protected": false,
  "status": "active"
}
~~~

Po zatwierdzeniu zmian (`git commit` + `git push` na `main`) Cloudflare Pages automatycznie zaktualizuje `bogaleccy.com` w kilkanaście sekund.