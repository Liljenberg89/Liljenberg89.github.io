# Portfolio

<!--
  Projektets egen fil. Skrivs aldrig över när standarden uppdateras.
  Den gemensamma standarden laddas automatiskt från .claude/rules/standard/.
  Håll filen kort (under ~100 rader). Den läses in i varje session.
-->

## Vad det är

En personlig portfoliowebbplats som presenterar projekt och erfarenhet för besökare, t.ex. rekryterare. Statisk React-app utan backend.

## Regler som aldrig bryts

Inga utöver standarden.

Vill du bryta mot en regel? Säg det och fråga först.

## Avvikelser från standarden

Se [docs/adr/0001](docs/adr/0001-projektets-grundstack.md).

- Ingen backend (`apps/api`), ingen databas och ingen docker-compose.
- Inget `packages/shared`. Eventuella zod-scheman för innehåll bor i `apps/web`.
- Ingen TanStack Query och ingen api-klient, eftersom det inte finns någon serverdata.
- TypeScript 6.0 och ESLint 9 (inte 7 och 10) tills `typescript-eslint` och `eslint-plugin-jsx-a11y` stöder de nya versionerna.

## Domänbegrepp

Inga ännu.

## Agenter

Obligatoriska granskare innan en PR öppnas. Rätta fynden, eller skriv i PR:en varför de inte rättas.

- `ui-designer` för allt som syns på sidan.
- `security` för nya eller uppdaterade beroenden, formulär och tredjepartsskript.

Vid behov (inte obligatorisk):

- `rekryterare` granskar CV-PDF:en (`cv/`), sidans innehåll, ATS-anpassning och att de stämmer överens. Kör efter CV-uppdateringar eller innan en ansökan. Klistra gärna in en jobbannons för nyckelordsmatchning.

## Lokalt

```bash
npm install
npm run dev       # Vite på http://localhost:5173
npm run check     # format, dolda tecken, typecheck, lint, test
npm run build     # bygger apps/web/dist
```

## Lärdomar

<!--
  Lägg till en rad när agenten gör samma misstag två gånger.
  Gäller lärdomen alla projekt? Flytta den till claude-standard i stället.
-->
