# Framsteg

<!-- Agenten lägger till 1–3 rader per avklarad uppgift. Det här är minnet mellan loopvarven. -->

- **T1:** `src/content/schema.ts` (zod, redan installerat) och `content.ts` med CV-innehållet, parsat vid modulladdning. Tagline och projektbeskrivningar/tech är "TODO". Utbildningarnas månader är gissade (CV:t anger bara år), och repo-namnen antas vara `Liljenberg89/<projekt>`. Ägaren bör verifiera båda.
- `cvPdfPath` är relativ till `public/` (`cv/FilipLiljenberg_CV.pdf`). T3 ska lägga på `import.meta.env.BASE_URL` vid rendering, så att `content.ts` går att läsa i Node utan Vite.
- Inför T2: importerna i `content.ts` saknar `.ts`-ändelse. Node kör TypeScript direkt men kräver ändelser, så skriptet kan behöva `allowImportingTsExtensions` eller köras via Vitest/Vite.
