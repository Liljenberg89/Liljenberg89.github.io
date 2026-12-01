# Framsteg

<!-- Agenten lägger till 1–3 rader per avklarad uppgift. Det här är minnet mellan loopvarven. -->

- **T1:** `src/content/schema.ts` (zod, redan installerat) och `content.ts` med CV-innehållet, parsat vid modulladdning. Tagline och projektbeskrivningar/tech är "TODO". Utbildningarnas månader är gissade (CV:t anger bara år), och repo-namnen antas vara `Liljenberg89/<projekt>`. Ägaren bör verifiera båda.
- `cvPdfPath` är relativ till `public/` (`cv/FilipLiljenberg_CV.pdf`). T3 ska lägga på `import.meta.env.BASE_URL` vid rendering, så att `content.ts` går att läsa i Node utan Vite.
- Inför T2: importerna i `content.ts` saknar `.ts`-ändelse. Node kör TypeScript direkt men kräver ändelser, så skriptet kan behöva `allowImportingTsExtensions` eller köras via Vitest/Vite.
- **T2:** `apps/web/scripts/find-placeholders.ts` (ren funktion som returnerar sökvägar som `content.projects[1].tech[0]`) och `check-content.ts` (CLI som kastar fel och därmed avslutas med felkod). `npm run check:content` i roten kör `node apps/web/scripts/check-content.ts`. Inget `@types/node` finns, så skriptet använder `throw` i stället för `process.exit`.
- Beslut: `allowImportingTsExtensions` i `apps/web/tsconfig.json`, `scripts` ingår i typecheck, och `content.ts` importerar `./schema.ts`. Filer som Node-skript importerar (även indirekt) måste använda `.ts`-ändelser och får inte använda `import.meta.env`.
- Ej verifierat: att köra `npm run check:content` på riktigt nekades i loopen (kräver godkännande). Kör det manuellt en gång. Det ska misslyckas och lista TODO-fälten.
