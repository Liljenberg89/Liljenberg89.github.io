# Framsteg

<!-- Agenten lägger till 1–3 rader per avklarad uppgift. Det här är minnet mellan loopvarven. -->

- **T1:** `src/content/schema.ts` (zod, redan installerat) och `content.ts` med CV-innehållet, parsat vid modulladdning. Tagline och projektbeskrivningar/tech är "TODO". Utbildningarnas månader är gissade (CV:t anger bara år), och repo-namnen antas vara `Liljenberg89/<projekt>`. Ägaren bör verifiera båda.
- `cvPdfPath` är relativ till `public/` (`cv/FilipLiljenberg_CV.pdf`). T3 ska lägga på `import.meta.env.BASE_URL` vid rendering, så att `content.ts` går att läsa i Node utan Vite.
- Inför T2: importerna i `content.ts` saknar `.ts`-ändelse. Node kör TypeScript direkt men kräver ändelser, så skriptet kan behöva `allowImportingTsExtensions` eller köras via Vitest/Vite.
- **T2:** `apps/web/scripts/find-placeholders.ts` (ren funktion som returnerar sökvägar som `content.projects[1].tech[0]`) och `check-content.ts` (CLI som kastar fel och därmed avslutas med felkod). `npm run check:content` i roten kör `node apps/web/scripts/check-content.ts`. Inget `@types/node` finns, så skriptet använder `throw` i stället för `process.exit`.
- Beslut: `allowImportingTsExtensions` i `apps/web/tsconfig.json`, `scripts` ingår i typecheck, och `content.ts` importerar `./schema.ts`. Filer som Node-skript importerar (även indirekt) måste använda `.ts`-ändelser och får inte använda `import.meta.env`.
- Ej verifierat: att köra `npm run check:content` på riktigt nekades i loopen (kräver godkännande). Kör det manuellt en gång. Det ska misslyckas och lista TODO-fälten.
- **T3:** `src/features/home/` innehåller `HomePage.tsx` (länk för att hoppa till `#main`, `SiteHeader`, `Hero` och en `Section` per post i `sections.ts`), `components/` och `sections.ts`. Det är den enda listan över sektioner (`id`, menytext, rubrik), och T4–T6 fyller skalen genom att skicka `children` till `Section` i `HomePage`. Routen pekar på den nya sidan. `index.html` har nu `lang="en"`, titel, beskrivning och OG-taggar (ingen `og:image`/`og:url` ännu, eftersom adressen är okänd före T8).
- Att radera `apps/web/src/pages/HomePage.tsx` nekades i loopen. Filen är död kod och kan tas bort manuellt. `NotFoundPage`/`ErrorPage` har fortfarande svensk text på en sida som annars är på engelska. Det bör åtgärdas (t.ex. i T13).
- **T4:** `About`, `Timeline` och `SkillGroups` i `src/features/home/components/` (rena, tar data via props). `HomePage` kopplar dem till sektionerna via `sectionContent` (en map från sektions-`id` till innehåll). T5 och T6 lägger till `projects` och `contact` där. Tidslinjen sorteras på `start` (nyast först, pågående först vid lika start) och visar månader som "Sep 2026" med fasta engelska förkortningar, alltså oberoende av locale. Stilar finns i `global.css` och använder bara tokens.
- `photo.src` renderas som det står, utan `BASE_URL`. Läggs ett foto in senare (och skärmbilder i T5) bör `src` få `BASE_URL` på samma sätt som CV-länken.
- **T5:** `src/content/repo-stats.ts` (zod-schema `repoStatsSchema` och `attachRepoStats`, som kastar fel med repots namn om statistik saknas) och `projects.ts` (parsar `repo-stats.json` och kopplar ihop vid modulladdning). `ProjectList`/`ProjectCard` i `features/home/components/`: featured först, i full bredd och märkt "Featured". Den genererade grafiken använder `--project-color` = `var(--color-lang-<slug>)` från `tokens.css` (TS, JS, HTML och CSS, annars `neutral`). Skärmbilder får `assetBase` (`BASE_URL`) som prefix.
- `repo-stats.json` har **platshållarvärden** (0 stjärnor, `language: null`) eftersom loopen inte använde nätverket. T7:s `fetch:repos` ska skriva samma format (en array med `repo`, `url`, `stars`, `language` och `fetchedAt`) och kan importera `repoStatsSchema` från `repo-stats.ts`. `resolveJsonModule` är påslaget i `apps/web/tsconfig.json`.

- Inför T6: `@testing-library/user-event` är installerat (devDependency i apps/web). `userEvent.setup()` installerar en egen stub för `navigator.clipboard`, så mocka urklippet efter `setup()` (t.ex. `vi.spyOn(navigator.clipboard, "writeText")`).
- **T6:** `Contact` i `features/home/components/` (mailto-länk, "Copy email", GitHub och valfri LinkedIn) är kopplad till `contact` i `sectionContent`. Statusraden (`role="status"`, `aria-live="polite"`) finns alltid i DOM:en så att skärmläsare uppfattar ändringen. Vid fel, eller när `navigator.clipboard` saknas, visas adressen i meddelandet så att den kan kopieras för hand.
- Leverans 1 är klar. T7 och T8 har `Säkerhetsgranskning: ja` och måste göras interaktivt, inte i loopen.
- **T7:** `apps/web/scripts/fetch-repo-stats.ts` (ren funktion med injicerad fetch, 10 s timeout, fel som nämner repot) och `fetch-repos.ts` (CLI som skriver `repo-stats.json`). Kör med `npm run fetch:repos`, där `GITHUB_TOKEN` är valfri lokalt. `repo-stats.json` har nu riktiga värden. Skripten typkontrolleras med `tsconfig.scripts.json` (`types: ["node"]`, nytt devDependency `@types/node`). `apps/web/tsconfig.json` tar inte längre med `scripts`, så Node-typerna läcker inte in i klienten.
- Säkerhetsgranskning (security) av T7, utan kritiska, höga eller medelallvarliga fynd. Rättat: `repoNameSchema` delas nu av content, repo-stats och skriptet och avvisar delar som bara består av punkter (`../x`). `githubUrlSchema` tillåter bara `https://github.com`. Timeout har lagts till, och ett svar som inte är JSON ger nu ett fel med reponamnet. Ej rättat (utanför T7): `LANGUAGE_SLUGS[language]` i `ProjectCard.tsx` bör använda `Object.hasOwn`. `demoUrl` borde begränsas till https.
- Inför T8 (från security): `permissions: contents: read` på jobbnivå. Ge `GITHUB_TOKEN` som `env` bara till steget `fetch:repos`, behåll `persist-credentials: false` och använd aldrig `pull_request_target`.
- **T8:** `.github/workflows/deploy.yml` körs vid push till main, varje natt 03:17 UTC och manuellt. Stegen är check, `fetch:repos` (token bara där), `check:content`, configure-pages, build med `BASE_PATH` och upload. Deploy-jobbet (`pages: write`, `id-token: write`) körs bara från `main`. `404.html` skapas av Vite-pluginet `scripts/spa-fallback.ts` (`enforce: 'post'`, eftersom Vites HTML-plugin skapar index.html i generateBundle). `vite.config.ts` normaliserar och validerar `BASE_PATH`, och routern (`src/router.ts`) använder `BASE_URL` som basename. `vite.config.ts` ligger nu i `tsconfig.scripts.json`, eftersom den använder `process.env`.
- Säkerhetsgranskning (security) av T8, utan kritiska, höga eller medelallvarliga fynd. Rättat: `if: refs/heads/main` på deploy och normalisering av `BASE_PATH`. Ej gjort: SHA-pinning av actions (majortaggar för first-party-actions bedöms ok för ett personligt projekt). Manuellt: kontrollera att miljön `github-pages` bara tillåter `main`.
- Lokalt i Git Bash översätts `BASE_PATH=/x` till en Windows-sökväg. Sätt `MSYS2_ENV_CONV_EXCL=BASE_PATH` vid test. CI (Linux) påverkas inte.
- **UI-granskning (ui-designer) före PR för leverans 1–2.** Rättat:
  - fokusringen har ett mellanrum så att den syns på primärknappen, och en transparent outline gör att fokus syns i Windows kontrastläge
  - 404- och felsidan är på engelska och har egen `<title>`
  - död `pages/HomePage.tsx` är borttagen
  - `scroll-padding` har marginal för menyn när den bryts på två rader
  - större klickytor i menyn, och menyn ligger i linje med innehållet
  - knappstil för "Copy email" och hover på knappar
  - `--measure: 65ch` för brödtext
  - fotot i About får `BASE_URL`
  - ingen ring runt `main` efter skip-länken
  - "Download CV (PDF)"
- Till T9 (leverans 3): hårdkodade värden i `global.css` ska bli tokens: `line-height: 1.2`, `10rem`, `12rem` och `18rem`, kantbredder och z-index. Kort och tidslinjekant har låg kontrast mot bakgrunden (surface/bg ca 1,1:1, dekorativt), och `--shadow-sm` syns inte i mörkt tema.
- Till T13 (leverans 3):
  - placera "Featured"-märket efter h3
  - använd `<time dateTime>` i tidslinjen
  - lägg till favicon och `og:image`
  - Contact-statusen läses inte upp igen vid ett andra klick
- Aktiv sektion i menyn hör till T12.
- **T9 (ui-designer, interaktivt):**
  - **Teman:** färger som `light-dark(ljus, mörk)` i `tokens.css`. `color-scheme` styr temat: `:root` är mörkt, `prefers-color-scheme: light` gäller när `data-theme` saknas, och `[data-theme='light'|'dark']` är ett explicit val. **T10 behöver bara sätta `data-theme` på `<html>`.**
  - **Typsnitt och tokens:** Inter och Space Grotesk via `@fontsource-variable/*/wght.css` i `main.tsx`. Nya tokens för typskala (display med clamp), avstånd (`--space-section`), kanter, z-index, fokus, `--tap-target`, `--duration-fast` och `--ease-out`.
  - **Test:** `src/styles/tokens.test.ts` kontrollerar AA-kontrast för båda teman.
  - **Förberett för senare uppgifter:** `.hero` har `position: relative; isolation: isolate`, så T11 kan lägga ett element med `z-index: -1` bakom texten. Hover på projektkort och aktiv sektion i menyn är inte byggda (T12).
- Säkerhetsgranskning (security) av typsnittspaketen: OK, utan skript eller transitiva beroenden och utan anrop till tredje part. Valfritt senare: importera bara latin och latin-ext för ett mindre bygge, och lägg till en rad med krediter och licens (OFL-1.1).
