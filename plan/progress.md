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
