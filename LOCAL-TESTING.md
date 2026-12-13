# DrukujŚwiat – uruchomienie i testowanie strony na Windows 11

Ta instrukcja prowadzi krok po kroku od pobrania projektu do otwarcia strony
w Chrome lub Edge na Twoim komputerze. Nie trzeba znać Astro ani programowania.
Wszystkie polecenia wpisujesz (albo wklejasz) w **PowerShell**.

Strona to tzw. strona statyczna: na komputerze uruchamiasz mały serwer
podglądu, który działa tylko lokalnie (adres `localhost`) i niczego nie
publikuje w internecie.

---

## 1. Czego potrzebujesz

| Program | Po co | Wymagany? |
|---|---|---|
| **Node.js 24** (wersja LTS „24.x”) | Uruchamianie, budowanie i testowanie strony | **Tak** |
| Google Chrome lub Microsoft Edge | Oglądanie strony | Tak (Edge jest już w Windows 11) |
| PHP 8.1 lub nowszy | Tylko do testów formularza kontaktowego (sekcja 10) | Nie |

Git nie jest potrzebny – projekt pobierasz jako plik ZIP.
Do pierwszej instalacji zależności (krok 5) potrzebny jest internet.

**Wersja Node.js:** projekt wymaga Node.js **24 lub nowszego** i był
sprawdzany na Node.js **24** – zainstaluj właśnie wersję 24.

---

## 2. Instalacja Node.js 24

1. Otwórz w przeglądarce: <https://nodejs.org/dist/latest-v24.x/>
2. Pobierz plik o nazwie w rodzaju **`node-v24.xx.x-x64.msi`**
   (końcówka `-x64.msi`; numery „xx.x” mogą się różnić).
   Jeśli Twój komputer ma procesor ARM (np. Snapdragon), wybierz `-arm64.msi`.
3. Uruchom pobrany plik i przejdź instalator, klikając **Next** – ustawienia
   domyślne są dobre. Opcji „Tools for Native Modules” **nie** trzeba zaznaczać.
4. Po instalacji **zamknij wszystkie okna PowerShell** i otwórz nowe (tak, by
   system „zobaczył” Node.js).
5. Sprawdź instalację – wklej w PowerShell:

```powershell
node -v
```

```powershell
npm -v
```

Pierwsze polecenie powinno pokazać `v24.…`, drugie numer wersji npm (np. `11.…`).

> **Jeśli `npm -v` pokazuje błąd** w rodzaju *„wykonywanie skryptów jest
> wyłączone w tym systemie”* – to domyślne zabezpieczenie PowerShell.
> Wklej jednorazowo poniższe polecenie (dotyczy tylko Twojego konta),
> potwierdź literą `T` (lub `Y`) i spróbuj ponownie:
>
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
> ```
>
> Alternatywa bez zmiany ustawień: w każdym poleceniu z tej instrukcji pisz
> `npm.cmd` zamiast `npm` (np. `npm.cmd ci`).

---

## 3. Pobranie i rozpakowanie projektu

1. Wejdź na <https://github.com/Smigielskyy/drukuj-swiat> (zaloguj się,
   jeśli repozytorium jest prywatne).
2. Kliknij przycisk z nazwą gałęzi (domyślnie **main**) i wybierz gałąź
   **`claude/quirky-fermi-8i69y9`**.
3. Kliknij zielony przycisk **Code** → **Download ZIP**.

   Zamiast kroków 2–3 możesz otworzyć bezpośredni link (po zalogowaniu):
   <https://github.com/Smigielskyy/drukuj-swiat/archive/refs/heads/claude/quirky-fermi-8i69y9.zip>
4. Rozpakuj ZIP (prawy przycisk → **Wyodrębnij wszystko…**) do folderu
   **`C:\Projekty`**. Powstanie folder w rodzaju
   `C:\Projekty\drukuj-swiat-claude-quirky-fermi-8i69y9`.
   Dla wygody zmień jego nazwę na **`drukuj-swiat`**.

Ta instrukcja zakłada dalej ścieżkę **`C:\Projekty\drukuj-swiat`**.

> Nie rozpakowuj projektu do folderu synchronizowanego przez OneDrive
> (często są to „Pulpit” i „Dokumenty”). Instalacja tworzy tysiące małych
> plików i synchronizacja bardzo wszystko spowalnia.

---

## 4. Otwarcie folderu projektu w PowerShell

**Sposób 1:** w Eksploratorze plików otwórz folder `C:\Projekty\drukuj-swiat`,
kliknij prawym przyciskiem w puste miejsce i wybierz **Otwórz w terminalu**.

**Sposób 2:** otwórz PowerShell (menu Start → wpisz „PowerShell”) i wklej:

```powershell
cd "C:\Projekty\drukuj-swiat"
```

Sprawdź, czy jesteś we właściwym folderze – na liście powinien być plik
`package.json`:

```powershell
Get-ChildItem package.json
```

Wszystkie dalsze polecenia uruchamiasz **w tym folderze**.

---

## 5. Instalacja zależności (jednorazowo)

```powershell
npm ci
```

Polecenie pobiera biblioteki dokładnie w wersjach zapisanych w
`package-lock.json` i tworzy folder `node_modules`. Trwa zwykle 1–3 minuty.
Na końcu zobaczysz podsumowanie w rodzaju `added … packages`.
Komunikaty `npm warn` / `npm notice` nie są błędami.

Powtórz ten krok tylko wtedy, gdy pobierzesz nowszą wersję projektu.

---

## 6. Uruchomienie serwera deweloperskiego (podgląd na żywo)

```powershell
npm run dev
```

Po kilku sekundach pojawi się komunikat z adresem. Otwórz w Chrome lub Edge:

**<http://localhost:4321/>**

- Serwer działa, dopóki okno PowerShell jest otwarte. Zmiany w plikach
  projektu są widoczne od razu po odświeżeniu strony.
- Pierwsze otwarcie strony ze zdjęciami może potrwać kilka sekund – zdjęcia
  są wtedy przygotowywane.
- W tym trybie działa też wewnętrzna strona z elementami projektu graficznego:
  <http://localhost:4321/styleguide/> (nie trafia do wersji produkcyjnej).

### Zatrzymanie serwera

W oknie PowerShell, w którym działa serwer, naciśnij **Ctrl + C**
(jeśli pojawi się pytanie *„Czy zakończyć zadanie wsadowe (T/N)?”*, wpisz `T`
i naciśnij Enter).

Jeśli serwer uruchomił się w tle (komunikat zawiera słowo `background`
albo `Stop: astro dev stop`), zatrzymasz go poleceniem:

```powershell
npx astro dev stop
```

Gdy port 4321 jest zajęty, uruchom serwer na innym porcie i otwórz
<http://localhost:4322/>:

```powershell
npm run dev -- --port 4322
```

---

## 7. Adresy wszystkich stron

Działają w serwerze deweloperskim (krok 6) i w podglądzie wersji produkcyjnej
(krok 9) – zamień ewentualnie numer portu.

| Strona | Adres |
|---|---|
| Strona główna | <http://localhost:4321/> |
| Druk ścienny (usługi) | <http://localhost:4321/druk-scienny/> |
| Dla firm | <http://localhost:4321/dla-firm/> |
| Dla domu | <http://localhost:4321/dla-domu/> |
| Realizacje | <http://localhost:4321/realizacje/> |
| Realizacja: Szkic nadrzecznej starówki | <http://localhost:4321/realizacje/szkic-nadrzecznej-starowki/> |
| O nas | <http://localhost:4321/o-nas/> |
| Obszar działania | <http://localhost:4321/obszar-dzialania/> |
| Kontakt | <http://localhost:4321/kontakt/> |
| Strona błędu 404 | <http://localhost:4321/404.html> (oraz każdy nieistniejący adres, np. <http://localhost:4321/nie-ma/>) |
| robots.txt | <http://localhost:4321/robots.txt> |

Strona jest celowo w trybie **staging**: każda podstrona ma `noindex, nofollow`,
a `robots.txt` blokuje roboty. Mapa strony (sitemap) powstaje dopiero
w zatwierdzonej wersji produkcyjnej – lokalnie jej nie ma i to jest poprawne.

Adres `/polityka-prywatnosci/` jeszcze nie istnieje (czeka na treść polityki
prywatności) i nie prowadzi do niego żaden link.

---

## 8. Zbudowanie wersji produkcyjnej

```powershell
npm run build
```

Polecenie kolejno:

1. sprawdza kod (`astro check` – na końcu `0 errors`),
2. buduje stronę do folderu **`dist`** (komunikat `10 page(s) built`),
3. sprawdza SEO gotowej strony (na końcu **`✓ No errors.`**).

Folder `dist` to dokładnie te pliki, które kiedyś zostaną wysłane na serwer
przez FTP/SFTP (razem z podfolderem `api` z formularzem PHP). Pierwsze
budowanie trwa dłużej (1–3 minuty), bo przygotowuje wszystkie rozmiary zdjęć.

---

## 9. Podgląd wersji produkcyjnej

Najpierw zbuduj stronę (krok 8), potem:

```powershell
npm run preview
```

Otwórz w Chrome lub Edge: **<http://localhost:4321/>**

To podgląd gotowych plików z folderu `dist` – tak będzie wyglądała strona
po wysłaniu na serwer (bez działającego PHP, patrz sekcja 10).

**Zatrzymanie:** **Ctrl + C** w oknie PowerShell. Jeśli podgląd uruchomił się
w tle (komunikat `Stop: astro preview stop`), wpisz:

```powershell
npx astro preview stop
```

Serwer deweloperski (krok 6) i podgląd (krok 9) używają tego samego portu –
nie uruchamiaj ich jednocześnie albo uruchom podgląd na innym porcie:

```powershell
npm run preview -- --port 4322
```

---

## 10. Formularz kontaktowy lokalnie

Formularz wysyła wiadomość do pliku PHP `api/kontakt.php`, który działa
na serwerze home.pl. Ważne zasady:

- **Formularz jest domyślnie wyłączony** (`'enabled' => false`
  w `public/api/kontakt-config.php`). Zostanie włączony dopiero po dodaniu
  informacji o przetwarzaniu danych osobowych i polityki prywatności.
- Lokalnie **żadna wiadomość nie jest nigdzie wysyłana**, a strona nigdy nie
  udaje, że wysłanie się powiodło.

### Co zobaczysz bez PHP (kroki 6 i 9)

Serwer Astro nie uruchamia PHP. Pola formularza i podpowiedzi przy błędach
(np. pusty e-mail) działają w przeglądarce, ale po kliknięciu **„Wyślij
wiadomość”** z poprawnie wypełnionymi polami pojawi się komunikat:

> *Nie udało się wysłać wiadomości. Spróbuj ponownie za chwilę albo napisz
> bezpośrednio na kontakt@drukujswiat.pl.*

To **oczekiwane** zachowanie lokalnie – nie jest to błąd strony.
Pod formularzem widać też ramkę *„[do uzupełnienia: informacja
o przetwarzaniu danych osobowych (RODO)]”* – to celowy znacznik brakującej treści.

### Opcjonalnie: test z prawdziwym PHP

Jeśli chcesz zobaczyć, jak odpowiada sam skrypt PHP, i uruchomić testy
formularza:

1. Wejdź na <https://windows.php.net/download/> i w sekcji **PHP 8.3** (lub
   8.4) pobierz **Zip** z wersji **VS16 x64 Non Thread Safe**
   (lub VS17 – zależnie od wersji PHP).
2. Rozpakuj go do folderu **`C:\php`** (tak, by istniał plik `C:\php\php.exe`).
3. Utwórz plik konfiguracyjny i włącz potrzebne rozszerzenia – wklej
   w PowerShell:

```powershell
Copy-Item C:\php\php.ini-development C:\php\php.ini
```

```powershell
(Get-Content C:\php\php.ini) -replace '^;extension_dir = "ext"', 'extension_dir = "ext"' -replace '^;extension=curl', 'extension=curl' -replace '^;extension=mbstring', 'extension=mbstring' | Set-Content C:\php\php.ini
```

4. Dodaj PHP do ścieżki **w bieżącym oknie** PowerShell (polecenie trzeba
   powtórzyć w każdym nowym oknie) i sprawdź wersję:

```powershell
$env:Path = "C:\php;" + $env:Path
```

```powershell
php -v
```

**a) Strona z działającym PHP** (najpierw `npm run build`):

```powershell
php -S localhost:8080 -t dist
```

Otwórz <http://localhost:8080/kontakt/>. Ponieważ formularz jest wyłączony,
skrypt odpowie „formularz wyłączony” i zobaczysz ten sam komunikat
„Nie udało się wysłać wiadomości…” z adresem e-mail. Pod adresem
<http://localhost:8080/api/kontakt.php> zobaczysz
`{"ok":false,"result":"method_not_allowed"}` – to znaczy, że PHP działa.
Zatrzymanie: **Ctrl + C**. (Wbudowany serwer PHP pokazuje własną stronę 404
zamiast strony DrukujŚwiat – to tylko cecha tego serwera testowego.)

**b) Automatyczne testy formularza** (najpierw `npm run build`):

```powershell
npm run test:php
```

Wynik: `kontakt-lib: … passed, 0 failed` i `kontakt-endpoint: … passed, 0 failed`.
Test sprawdza walidację, ochronę przed spamem, limity i treść wiadomości.
Na czas testu włącza formularz tylko w uruchomionym przez siebie serwerze,
a zamiast wysyłki e-maila zapisuje wiadomość do pliku tymczasowego –
**nic nie jest wysyłane** i nic nie zmienia się w plikach projektu.
(Linie zaczynające się od `[kontakt] mail() returned false` są częścią testu.)

> Testy PHP zostały sprawdzone na Linuksie. Na Windows powinny działać tak
> samo; jeśli test `kontakt-endpoint` zgłosi problem z uruchomieniem serwera,
> nie wpływa to na samą stronę – prawdziwy test wysyłki i tak odbywa się na
> serwerze home.pl (opis w `docs/contact-form.md`, sekcja 3).

---

## 11. Testy i kontrole

| Polecenie | Co sprawdza | Oczekiwany wynik |
|---|---|---|
| `npm test` | Testy jednostkowe (strony, SEO, galeria, formularz, zdjęcia) | `ℹ fail 0` |
| `npm run check` | Typy i składnię kodu Astro/TypeScript | `0 errors` |
| `npm run build` | Kontrola kodu + budowanie + kontrola SEO | `✓ No errors.` |
| `npm run check:seo` | Sama kontrola SEO (po `npm run build`) | `✓ No errors.` |
| `npm run test:php` | Testy formularza PHP (wymaga PHP, po `npm run build`) | `0 failed` (dwa razy) |

Polecenia do skopiowania:

```powershell
npm test
```

```powershell
npm run check
```

```powershell
npm run build
```

```powershell
npm run check:seo
```

```powershell
npm run test:php
```

---

## 12. Najczęstsze problemy

| Objaw | Rozwiązanie |
|---|---|
| `npm : … wykonywanie skryptów jest wyłączone` | Sekcja 2 – `Set-ExecutionPolicy …` albo `npm.cmd` zamiast `npm`. |
| `node : nie rozpoznano nazwy „node”` | Zamknij i otwórz ponownie PowerShell po instalacji Node.js; sprawdź `node -v`. |
| `npm ci` kończy się błędem `EBADENGINE` lub strona nie startuje | Sprawdź `node -v` – potrzebny jest Node.js 24. |
| `npm ci` zgłasza `EPERM` / „operation not permitted” | Zamknij inne okna z projektem (np. edytor, Eksplorator w `node_modules`), wyłącz synchronizację OneDrive dla folderu i powtórz. |
| „Port 4321 is in use” | Inny serwer już działa – zatrzymaj go (Ctrl + C, `npx astro dev stop`, `npx astro preview stop`) albo użyj `-- --port 4322`. |
| `npm run preview` pokazuje błąd o braku `dist` | Najpierw `npm run build`. |
| Coś przestało działać po pobraniu nowej wersji | Usuń zależności i zainstaluj je ponownie: |

```powershell
Remove-Item -Recurse -Force node_modules
```

```powershell
npm ci
```

---

## 13. Najkrótsza ścieżka (ściąga)

```powershell
cd "C:\Projekty\drukuj-swiat"
```

```powershell
npm ci
```

```powershell
npm run dev
```

Otwórz <http://localhost:4321/> w Chrome lub Edge. Zatrzymanie: **Ctrl + C**.

Wersja produkcyjna:

```powershell
npm run build
```

```powershell
npm run preview
```

---

### Co jest w projekcie (dla porządku)

- `src/` – strony, komponenty, style, dane, zdjęcia realizacji i wizualizacje
- `public/` – pliki kopiowane bez zmian (formularz PHP w `public/api/`,
  obraz do udostępnień w `public/og/`; ikony strony – favicon – zostaną dodane później)
- `scripts/` – kontrola SEO po budowaniu, sprawdzanie nowych wizualizacji
- `tests/` – testy jednostkowe (Node.js) i testy PHP
- `docs/` – dokumentacja: SEO, formularz kontaktowy, zdjęcia, wizualizacje
- `astro.config.ts`, `tsconfig.json`, `package.json`, `package-lock.json` – konfiguracja

Ten etap to wyłącznie lokalny podgląd: nic nie jest publikowane na home.pl,
indeksowanie przez wyszukiwarki pozostaje wyłączone.
