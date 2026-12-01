# Uppgifter: Portfolio v1

<!-- Fylls i av /prd-to-tasks. Formatet beskrivs i skillen. Skriv inga exempel-kryssrutor här: loopen och lägesbilden räknar varje kryssruta som en uppgift. -->

Källa: `plan/prd.md`. AC-nummer räknas uppifrån i PRD:ns "Acceptanskriterier" (1–15).
Innehållskälla: `cv/FilipLiljenberg_CV.pdf` (lokal, ignoreras av git). `cv/FilipLiljenberg_brev.pdf` får **aldrig** läsas in i appen eller publiceras.

## Leverans 1: innehåll och grundsida

- [x] **T1 [frontend]: Innehållsscheman och datafil**
  - Gör: lägg till `zod` i `apps/web`. Skapa `src/content/schema.ts` med Profile, TimelineEntry, SkillGroup och Project enligt PRD:ns datamodell, med regler: 1–6 projekt, högst ett `featured`, projekt utan `repo` kräver `screenshot`, `alt` krävs när bild finns, `end` ≥ `start`. `linkedinUrl` är valfritt (finns inte i CV:t). Skapa `src/content/content.ts` med riktigt innehåll från CV:t (profil, erfarenhet, utbildning, kompetenser) som parsas med schemat när modulen laddas, så att ogiltig data stoppar bygget. Projekten: PuderS-kert (featured), step-tracker och schema med `repo`. Beskrivningar som inte finns i CV:t eller repona markeras med "TODO". "Download CV" pekar på `cv/FilipLiljenberg_CV.pdf` under `BASE_URL`, och filen läggs in manuellt. Telefonnummer visas inte på sidan.
  - Klart när: enhetstester visar att schemat avvisar varje regelbrott ovan och godkänner giltig data, och att `content.ts` parsas utan fel. `npm run check` är grönt. (AC: 1)
- [x] **T2 [frontend]: Kontroll av exempeltext före publicering**
  - Gör: skript i `apps/web/scripts/` (Node 26 kör TypeScript direkt) och `npm run check:content` i roten. Skriptet går igenom alla strängar i innehållet och avslutas med felkod om någon innehåller "lorem" eller "todo" (oavsett skiftläge), med fältets sökväg i meddelandet. Det ingår **inte** i `npm run check`.
  - Klart när: tester visar att funktionen hittar exempeltext i nästlade fält och rapporterar sökvägen, och godkänner ren data. (AC: 1)
- [x] **T3 [frontend]: Sidans skelett och hero**
  - Gör: ändra `index.html` till `lang="en"`, med titel, meta-beskrivning och Open Graph-taggar. Byt `HomePage` mot en sida med länk för att hoppa till innehållet, en fast meny med ankarlänkar (About, Projects, Experience, Skills, Contact) och sektionsskal med `id`. Hero-sektionen visar namn, titel, tagline, "View projects" (`#projects`) och "Download CV" (`download`-attribut). Gör komponenterna under `src/features/home/`.
  - Klart när: komponenttester hittar rubriken med namnet, CV-länken med `download` och rätt `href`, menylänkar som matchar sektionernas `id` och länken för att hoppa till innehållet. (AC: 2, 3, 6)
- [x] **T4 [frontend]: About, Experience & Education och Skills**
  - Gör: sektioner som renderar profiltext (och foto om det finns), en tidslinje sorterad nyast först med "Present" när `end` saknas, och grupperade kompetenser. Valfria fält döljer sitt element.
  - Klart när: komponenttester med testdata visar sortering, "Present", dolda valfria fält och alla kompetensgrupper. (AC: 3)
- [x] **T5 [frontend]: Projects**
  - Gör: RepoStats-schema och incheckad `src/content/repo-stats.json` för de valda repona. Projektkort med titel, beskrivning, tekniktaggar, stjärnor och språk när `repo` finns, repo- och demolänk bara när de finns, skärmbild eller genererad grafik (gradient med namn och språkfärg, neutral när `language` är `null`). Featured visas först och större. Saknar ett projekt med `repo` en post i RepoStats ska valideringen misslyckas.
  - Klart när: komponenttester täcker kort med och utan repo, demo och skärmbild, `language: null` och att featured visas först. (AC: 4)
- [x] **T6 [frontend]: Contact**
  - Gör: e-post som `mailto:`-länk i klartext, "Copy email" via `navigator.clipboard` med en bekräftelse i en `aria-live`-region och ett felmeddelande när urklippet inte är tillgängligt, samt länkar till GitHub och LinkedIn (om den finns).
  - Klart när: komponenttester med `userEvent` och mockat urklipp visar bekräftelse vid lyckat fall och felmeddelande vid fel. (AC: 5)

## Leverans 2: bygge och drift

- [x] **T7 [devops]: Skript som hämtar RepoStats**
  - Gör: skript i `apps/web/scripts/` som läser projekten med `repo`, anropar `GET https://api.github.com/repos/{owner}/{repo}` (med `Authorization: Bearer $GITHUB_TOKEN` om variabeln finns), validerar svaret med zod och skriver `repo-stats.json`. Vid 404, 403/429, nätverksfel eller ogiltigt svar avslutas det med felkod och ett meddelande som nämner repot. Lägg till `npm run fetch:repos`.
  - Klart när: tester med mockad fetch täcker lyckat fall, 404, 403/429, nätverksfel och ogiltigt svar. Token loggas aldrig. (AC: 7)
  - Säkerhetsgranskning: ja
- [x] **T8 [devops]: Pages-workflow**
  - Gör: `.github/workflows/deploy.yml` som körs vid push till `main`, varje natt och manuellt. Stegen är `npm ci`, `npm run check`, `fetch:repos`, `check:content`, bygget och publicering med `actions/deploy-pages`. Minsta behörigheter (`pages: write`, `id-token: write`, `contents: read`). Sökvägen hämtas från `actions/configure-pages` och används som Vites `base` och routerns `basename` (`import.meta.env.BASE_URL`). Bygget kopierar `index.html` till `404.html`. Ett misslyckat steg publicerar ingenting.
  - Klart när: `npm run build` skapar `dist/404.html`, ett test visar att routern använder `BASE_URL` som `basename`, och workflowet har rätt triggers och behörigheter. (AC: 8, 9)
  - Säkerhetsgranskning: ja

## Leverans 3: wow-känsla, tema och tillgänglighet

- [x] **T9 [ui]: Designtokens och typsnitt**
  - Gör: färgpalett för mörkt (standard) och ljust tema med en accentfärg och AA-kontrast, en typskala och typsnitt inbäddade i sidan (t.ex. `@fontsource-variable`) med `font-display: swap`. Inga Google Fonts.
  - Klart när: tokens finns för båda teman via `data-theme`, inga hårdkodade färger finns utanför `tokens.css` och kontrastparen är dokumenterade i en kommentar med uppmätt kvot ≥ 4,5:1. (AC: 13)
  - Säkerhetsgranskning: ja
- [x] **T10 [frontend]: Temaväxlare**
  - Gör: standard enligt `prefers-color-scheme`. En knapp i menyn med `aria-label` växlar tema, och valet sparas i `localStorage`. Ett litet inline-skript i `index.html` sätter `data-theme` före första renderingen. Allt fungerar när `localStorage` kastar fel.
  - Klart när: tester visar att standardvalet följer systemet, att växlingen sparas och gäller nästa gång, och att inget fel uppstår när `localStorage` är otillgängligt. (AC: 12)
- [x] **T11 [ui]: Signaturelement i hero-sektionen**
  - Gör: ett interaktivt element i canvas eller SVG som reagerar på muspekaren, utan tunga bibliotek, dekorativt (`aria-hidden`) och pausat när det inte syns. Med `prefers-reduced-motion` visas en statisk variant.
  - Klart när: tester visar att den statiska varianten renderas när `matchMedia('(prefers-reduced-motion: reduce)')` matchar och att elementet är dolt för hjälpmedel. (AC: 10)
- [x] **T12 [ui]: Animationer vid scroll och hover**
  - Gör: sektioner animeras in med IntersectionObserver och CSS, och projektkort får hover- och fokuseffekter. Ingen animation med `prefers-reduced-motion`, och innehållet är synligt även utan JS-observer.
  - Klart när: tester visar att sektionerna markeras som synliga när de korsar viewporten och direkt vid reducerad rörelse. (AC: 11)
- [x] **T13 [ui]: Tillgänglighetsgenomgång**
  - Gör: axe-tester av hela sidan i båda teman (t.ex. `vitest-axe`), samt kontroll av rubrikordning, fokusordning och synlig fokusmarkering. Rätta fynden.
  - Klart när: axe-testerna rapporterar inga fel i något av temana. (AC: 13, 14)
  - Säkerhetsgranskning: ja
- [x] **T14 [devops]: Lighthouse CI**
  - Gör: kör Lighthouse CI mot den byggda `dist/` i Pages-workflowet före publicering, i mobilläge och med krav på minst 0,95 i Performance, Accessibility, Best Practices och SEO.
  - Klart när: workflowet stoppar publiceringen om något värde understiger 0,95, och lokal körning går igenom. (AC: 15)
  - Säkerhetsgranskning: ja

## Leverans 3b: mer levande

Ägaren vill ha sidan "mer levande" och valde alla fyra förslagen. Gemensamma krav för T15–T18: ingen rörelse alls vid `prefers-reduced-motion: reduce`, inga nya beroenden, animera bara `transform`, `opacity` och registrerade custom properties (ingen layout), pausa när elementet inte syns, alla värden som tokens, och `npm run lighthouse` ska fortfarande ge minst 0,95 i alla kategorier (kör `npm run build` först). Följ mönstren i `HeroField.tsx`, `usePrefersReducedMotion.ts` och `useRevealOnScroll.ts`.

- [x] **T15 [ui]: Rörelse i hero utan mus**
  - Gör: när pekaren inte rört sig på en stund (och alltid på touch, alltså utan `(hover: hover) and (pointer: fine)`) driver strålkastaren i `HeroField` långsamt runt i en mjuk bana (t.ex. en Lissajous-kurva via requestAnimationFrame eller en CSS-animation av `--pointer-x/-y`) inom hero, men undviker textblocket på smala skärmar. Prickarna "andas" svagt (långsam pulsering av opacitet eller storlek på det upplysta lagret, flera sekunder per cykel). Pekarrörelse tar över direkt, och driften återupptas efter en paus utan att hoppa. Registrera `pointermove` bara vid fin pekare, och cacha `getBoundingClientRect` (uppdatera vid scroll och resize) i stället för att mäta varje frame.
  - Klart när: tester visar att driften startar utan pekare, att pekarrörelse tar över, att inget animeras vid reducerad rörelse och att inget körs när elementet är utanför bild (mockad IntersectionObserver).
- [ ] **T16 [ui]: Intro-animation i hero**
  - Gör: namn, titel, tagline och knappar glider in i en kort kaskad (ca 0,6–0,9 s totalt, fördröjning per rad via en custom property) när sidan laddas. Använd **bara `transform`**, ingen `opacity: 0`, så att h1 målas direkt och LCP inte fördröjs. Bara CSS, ingen JS. Ingenting vid reducerad rörelse.
  - Klart när: ett test visar att hero-raderna har intro-klassen eller attributet i rätt ordning, och Lighthouse visar att LCP inte har ökat mer än marginellt jämfört med före (ca 2,3 s lokalt).
- [ ] **T17 [ui]: Projektkort som följer musen**
  - Gör: ett mjukt sken i accentfärg följer pekaren över varje projektkort, och kanten lyser upp närmast pekaren (radial-gradient med `--glow-x/-y` satta från `pointermove` på kortet, högst en gång per frame). Bara vid fin pekare och utan reducerad rörelse. Texten ska behålla AA-kontrast (skenet ligger under innehållet och är svagt).
  - Klart när: tester visar att `--glow-x/-y` uppdateras vid pointermove över ett kort, att inget sätts vid reducerad rörelse eller grov pekare, och att lyssnare tas bort vid unmount.
- [ ] **T18 [frontend]: Aktiv sektion i menyn**
  - Gör: menyn markerar den sektion som syns (IntersectionObserver på sektionerna) med `aria-current="true"` på länken och en indikator som glider mellan länkarna (transform, eller en understrykning som tonar). Fungerar också efter ett ankarhopp. Utan rörelse vid reducerad rörelse, men markeringen syns fortfarande.
  - Klart när: tester med mockad IntersectionObserver visar att rätt länk får `aria-current` när en sektion korsar viewporten, att bara en länk är aktiv åt gången och att ingen är aktiv högst upp på sidan (i hero).

## Manuellt (utanför loopen)

- Granska texterna i `content.ts` och ersätt alla "TODO" innan första publiceringen (`npm run check:content` måste gå igenom).
- Lägg CV-PDF:en i `apps/web/public/cv/FilipLiljenberg_CV.pdf` (eventuellt en version utan telefonnummer, se öppna frågor i PRD:n).
- Lägg till LinkedIn-adressen om du vill visa den.
- Skapa GitHub-repot, pusha och sätt Pages-källan till "GitHub Actions".
- Lägg till claude-standard och fler projekt i `content.ts` när repona är städade och publika.
