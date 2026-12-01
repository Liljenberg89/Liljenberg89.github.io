# Portfolio v1

Status: utkast · Datum: 2026-12-01

## Problem

Ägaren är nyutbildad utvecklare och söker sitt första jobb. Rekryterare och tekniska granskare lägger några sekunder på en kandidat. Ett CV i PDF och en GitHub-profil med blandade skolprojekt visar varken vad kandidaten kan eller vad som är bäst. En egen sida som är snabb, snygg och tillgänglig ger ett minnesvärt första intryck och visar dessutom hantverket i praktiken.

## Mål

- En besökare förstår inom 5 sekunder vem ägaren är, vad hen söker och hur man når hen (hero-sektionen).
- Besökaren kan läsa hela CV:t på sidan och ladda ner det som PDF.
- 1–6 utvalda projekt visas med beskrivning, teknik och live-data från GitHub (stjärnor och språk).
- Sidan ger en wow-känsla utan att offra prestanda: Lighthouse 95+ i Performance, Accessibility, Best Practices och SEO, i mobilläge.
- Sidan hålls aktuell automatiskt med ett nattligt bygge, och ett misslyckat bygge publicerar aldrig en trasig sida.

## Utanför scope

- Backend, databas och kontaktformulär (se ADR 0001)
- Besöksstatistik, cookies och tredjepartsskript
- Detaljsidor för projekten
- Fler språk än engelska
- Blogg och certifikat
- Automatisk generering av CV-PDF:en (PDF:en läggs in för hand)
- Egen domän (kan läggas till senare utan kodändring)
- 3D och WebGL (three.js med flera)
- Att städa de utvalda GitHub-repona (README, skärmbilder, demo). Det sker i ett eget spår.

## Användarberättelser

1. Som rekryterare vill jag direkt se namn, titel och vad kandidaten söker så att jag snabbt kan avgöra om profilen passar.
2. Som rekryterare vill jag ladda ner CV:t som PDF så att jag kan skicka det vidare eller lägga in det i vårt rekryteringssystem.
3. Som rekryterare vill jag läsa erfarenhet, utbildning och kompetenser direkt på sidan, även i mobilen.
4. Som teknisk granskare vill jag se ett fåtal utvalda projekt med teknik, länk till koden och live-demo så att jag kan bedöma kodkvaliteten.
5. Som besökare vill jag kunna kontakta ägaren med ett klick (e-post, LinkedIn eller GitHub) och kunna kopiera e-postadressen.
6. Som besökare vill jag kunna välja ljust eller mörkt tema, och sidan ska komma ihåg valet.
7. Som besökare som använder tangentbord, skärmläsare eller har minskad rörelse aktiverat vill jag kunna använda hela sidan utan hinder.
8. Som ägare vill jag ändra innehåll i en enda datafil och få ett tydligt fel vid bygget om något saknas eller är exempeltext.
9. Som ägare vill jag att stjärnor och språk för mina repon uppdateras automatiskt utan att jag gör något.

## Datamodell

Allt innehåll ligger i statiska datafiler i `apps/web` och valideras med zod när sidan byggs och i tester. Det finns inget `packages/shared` (ADR 0001). Schemana ligger i `apps/web/src/content/`.

**Profile** (en post)

| Fält        | Typ             | Krav                                               |
| ----------- | --------------- | -------------------------------------------------- |
| name        | string          | obligatoriskt                                      |
| title       | string          | obligatoriskt, t.ex. "Junior Full-stack Developer" |
| tagline     | string          | obligatoriskt, en mening om vad hen söker          |
| about       | string          | obligatoriskt                                      |
| photo       | `{ src, alt }`  | valfritt. Finns det är `alt` obligatoriskt         |
| email       | string (e-post) | obligatoriskt                                      |
| linkedinUrl | URL             | valfritt (finns inte i CV:t), länken döljs utan    |
| githubUrl   | URL             | obligatoriskt                                      |
| cvPdfPath   | string          | obligatoriskt, sökväg till fil i `public/`         |

**TimelineEntry** (lista, Experience & Education)

| Fält         | Typ                     | Krav                                            |
| ------------ | ----------------------- | ----------------------------------------------- |
| kind         | `"work" \| "education"` | obligatoriskt                                   |
| title        | string                  | obligatoriskt (roll eller utbildning)           |
| organization | string                  | obligatoriskt                                   |
| start        | `YYYY-MM`               | obligatoriskt                                   |
| end          | `YYYY-MM`               | valfritt. Saknas = pågående. Måste vara ≥ start |
| description  | string                  | valfritt                                        |

**SkillGroup** (lista)

| Fält   | Typ      | Krav                                              |
| ------ | -------- | ------------------------------------------------- |
| name   | string   | obligatoriskt, t.ex. "Frontend"                   |
| skills | string[] | obligatoriskt, minst 1. Inga nivåer eller procent |

**Project** (lista, 1–6 poster)

| Fält        | Typ            | Krav                                          |
| ----------- | -------------- | --------------------------------------------- |
| title       | string         | obligatoriskt                                 |
| description | string         | obligatoriskt, 1–2 meningar                   |
| tech        | string[]       | obligatoriskt, minst 1                        |
| repo        | `owner/name`   | valfritt. Saknas = projekt utan publik kod    |
| demoUrl     | URL            | valfritt                                      |
| screenshot  | `{ src, alt }` | valfritt. Finns det är `alt` obligatoriskt    |
| featured    | boolean        | valfritt. Högst ett projekt får vara featured |

Regel: ett projekt utan `repo` måste ha `screenshot`.

**RepoStats** (genereras vid bygget, en post per projekt med `repo`)

| Fält      | Typ            |
| --------- | -------------- |
| repo      | `owner/name`   |
| url       | URL (html_url) |
| stars     | number         |
| language  | string \| null |
| fetchedAt | ISO-datum      |

RepoStats sparas i en genererad JSON-fil som checkas in i repot. Den används vid utveckling och i tester utan nätverk. CI-bygget skriver över filen innan Vite bygger, och ändringen committas inte tillbaka.

## Behörighet

| Roll            | Läsa          | Skapa                 | Ändra                 | Radera                |
| --------------- | ------------- | --------------------- | --------------------- | --------------------- |
| Besökare (alla) | Allt på sidan | –                     | –                     | –                     |
| Ägaren          | –             | Via datafilen och git | Via datafilen och git | Via datafilen och git |

Det finns ingen inloggning. Allt innehåll är publikt.

## API

Inget eget API. Byggsteget (ett Node-skript före `vite build`) anropar GitHubs REST API:

| Metod | Sökväg                                        | Request                                                    | Response                                                       | Fel                                                                                                                                                            |
| ----- | --------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET   | `https://api.github.com/repos/{owner}/{repo}` | `Authorization: Bearer $GITHUB_TOKEN` i CI (valfri lokalt) | `html_url`, `stargazers_count`, `language` (valideras med zod) | 404 (repot finns inte eller är privat), 403/429 (rate limit), nätverksfel eller ogiltigt svar. **Alla fel stoppar bygget** med ett meddelande som nämner repot |

## UI

En enda sida som man scrollar, plus en 404-sida. Sidan är mobil först och testas vid 360, 768 och 1280 px.

- **Meny:** fast överst, med länkar till varje sektion (ankare) och temaväxlaren. I mobilen blir den kompakt.
- **Hero:** namn, titel, tagline, knapparna "View projects" (till #projects) och "Download CV" (PDF) samt ett interaktivt signaturelement i canvas eller SVG som reagerar på muspekaren.
- **About:** text och eventuellt foto.
- **Projects:** kort med skärmbild eller genererad grafik (gradient med namn och språkfärg), titel, beskrivning, tekniktaggar, stjärnor och språk när `repo` finns, samt länkar till repo och demo när de finns. Det projekt som är featured visas först och större.
- **Experience & Education:** tidslinje.
- **Skills:** grupperade listor.
- **Contact:** e-post i klartext med `mailto:`, knappen "Copy email" med en synlig och uppläst bekräftelse, samt länkar till GitHub och LinkedIn (om den finns).
- **404:** meddelande och länk till startsidan.
- **Tema:** mörkt som grund och ljust om systemet föredrar det. Växlaren sparar valet i `localStorage` och det gäller vid nästa besök.
- **Animationer:** mjuka animationer när sektioner scrollas in och hover-effekter på projektkort. Allt stängs av med `prefers-reduced-motion`.

Tillstånd: innehållet är statiskt och validerat vid bygget, så det finns inga laddnings- eller feltillstånd för data i runtime. Tomma valfria fält döljer sitt element. Inga tomma rubriker eller knappar visas. Kopiering av e-post som misslyckas (urklipp otillgängligt) visar ett felmeddelande, och e-postadressen syns fortfarande att kopiera för hand.

## Kantfall och regler

- Innehållsvalideringen misslyckas → bygget och `npm run check` misslyckas med fältets sökväg i meddelandet.
- Text som innehåller "Lorem" eller "TODO" (oavsett skiftläge) i innehållsdatan → valideringen misslyckas.
- Fler än ett projekt har `featured` → valideringen misslyckas.
- 0 eller fler än 6 projekt → valideringen misslyckas.
- `end` före `start` i tidslinjen → valideringen misslyckas.
- GitHub-hämtningen misslyckas (privat eller borttaget repo, rate limit, nätverk) → bygget misslyckas och den publicerade sidan förblir oförändrad.
- `language` är `null` från GitHub → språket visas inte, och grafiken faller tillbaka på en neutral färg.
- Okänd URL på GitHub Pages → `404.html` (kopia av `index.html`) laddar appen, och React Router visar 404-sidan.
- `localStorage` är otillgängligt (t.ex. strikt privat läge) → temaväxlaren fungerar under besöket men sparar inte valet. Inget fel visas.

## Icke-funktionella krav

- **Prestanda:** Lighthouse 95+ i alla fyra kategorier i mobilläge. Inga tunga bibliotek för animation eller 3D. Typsnitten bäddas in i sidan (inga Google Fonts) och laddas med `font-display: swap`.
- **Personuppgifter:** inga cookies, ingen spårning och inga tredjepartsskript eller anrop från webbläsaren. Bara ägarens egna uppgifter publiceras. Inga uppgifter om besökare samlas in.
- **Säkerhet:** inga hemligheter i frontend. `GITHUB_TOKEN` används bara i CI-bygget och når aldrig klientkoden.
- **Tillgänglighet:** WCAG 2.2 AA i båda teman. Semantisk HTML, rubriker i ordning, allt nåbart med tangentbord, synlig fokusmarkering, en länk för att hoppa till innehållet, alt-text på alla bilder och `aria-label` på ikonknappar.
- **Rörelse:** `prefers-reduced-motion` stänger av alla animationer inklusive signaturelementet, eller visar en statisk variant av det.
- **SEO och delning:** titel, meta-beskrivning, `lang="en"` och Open Graph-taggar.
- **Drift:** GitHub Pages via GitHub Actions. Bygget körs vid push till `main` och varje natt med en schemalagd körning.

## Acceptanskriterier

Uppdelat i tre leveranser, så att sidan kan publiceras tidigt och sedan växa.

**Leverans 1: innehåll och grundsida**

- [ ] Innehållsschemana avvisar data som saknar obligatoriska fält, innehåller "Lorem" eller "TODO", har fler än ett featured-projekt, har 0 eller fler än 6 projekt, har ett projekt utan både `repo` och `screenshot`, eller har `end` före `start`.
- [ ] Startsidan visar namn, titel och tagline i hero-sektionen, och "Download CV" länkar till PDF:en med `download`-attribut.
- [ ] Sektionerna About, Projects, Experience & Education, Skills och Contact renderas från datafilen, och menyns länkar pekar på respektive sektion.
- [ ] Ett projektkort visar repo- och demolänk bara när fälten finns, stjärnor och språk från RepoStats när `repo` finns, och genererad grafik när skärmbild saknas.
- [ ] Contact visar e-postadressen som en `mailto:`-länk. "Copy email" kopierar adressen och visar en bekräftelse som skärmläsare läser upp, och vid fel visas ett felmeddelande.
- [ ] Sidan har `lang="en"`, titel, meta-beskrivning och Open Graph-taggar.

**Leverans 2: bygge och drift**

- [ ] Byggskriptet hämtar RepoStats för alla projekt med `repo` och skriver JSON-filen. Vid 404, 403/429, nätverksfel eller ogiltigt svar avslutas det med en felkod och ett meddelande som nämner repot (testat med mockad fetch).
- [ ] GitHub Actions bygger och publicerar till Pages vid push till `main` och varje natt. Ett misslyckat bygge publicerar ingenting.
- [ ] Bygget skapar `404.html`, och en okänd sökväg visar appens 404-sida.

**Leverans 3: wow-känsla, tema och tillgänglighet**

- [ ] Hero-sektionen har ett interaktivt signaturelement som reagerar på muspekaren. Med `prefers-reduced-motion` visas en statisk variant.
- [ ] Sektioner animeras in vid scroll och projektkort har hover-effekt. Med `prefers-reduced-motion` förekommer ingen animation.
- [ ] Temat följer `prefers-color-scheme` som standard. Växlaren byter tema, valet sparas i `localStorage` och gäller vid nästa besök, och sidan fungerar utan `localStorage`.
- [ ] Allt interaktivt går att nå och använda med tangentbord, med synlig fokusmarkering, och det finns en länk för att hoppa till innehållet.
- [ ] Inga automatiska tillgänglighetsfel (axe) i båda teman, och kontrasten klarar AA.
- [ ] Lighthouse 95+ i alla fyra kategorier i mobilläge på den publicerade sidan.

## Öppna frågor

- Ska About-sektionen ha ett foto? (Schemat tillåter det men kräver det inte.)
- Ordningen i tidslinjen: nyast först föreslås.
- Ska bilderbok visas som projekt utan kodlänk? Det avgörs när innehållet fylls i.
- Telefonnumret finns i CV-PDF:en men visas inte på sidan. Ok att PDF:en med telefonnummer är publik?
