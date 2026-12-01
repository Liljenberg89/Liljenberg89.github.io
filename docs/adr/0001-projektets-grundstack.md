# 0001. Projektets grundstack

- Status: accepterad
- Datum: 2026-12-01

## Kontext

Projektet är en personlig portfolio: statiskt innehåll som ska visas snabbt och vara tillgängligt. Det finns ingen inloggning, ingen betalning och inget innehåll som användare skapar. Standarden (`.claude/rules/standard/`) förutsätter en fullstack-monorepo med Express, MongoDB och delade zod-kontrakt.

## Beslut

Vi använder standardens frontendstack: React + Vite + TypeScript (strict), React Router, Vitest + React Testing Library, ESLint (flat config) och Prettier i en npm workspaces-monorepo på Node 26.

Avvikelser från standarden:

- **Ingen backend och ingen databas.** Ingen `apps/api` och ingen MongoDB/docker-compose.
- **Inget `packages/shared`.** Det finns inga API-kontrakt att dela. Behövs zod-scheman för innehåll bor de i `apps/web`.
- **Ingen TanStack Query och ingen `lib/api.ts`.** Det finns ingen serverdata att hämta.
- **TypeScript 6.0 och ESLint 9** i stället för de senaste majorversionerna (TS 7, ESLint 10). Anledningen är att `typescript-eslint` ännu inte stöder TS ≥ 6.1 och att `eslint-plugin-jsx-a11y` ännu inte stöder ESLint 10. Uppgradera när de släpper stöd.

## Alternativ som övervägdes

- **Full standardstack (web + api + MongoDB):** förberedd för kontaktformulär eller admin, men kostar drift och komplexitet utan att något behov finns idag.
- **Ren statisk sajtgenerator (t.ex. Astro):** mindre JavaScript, men bryter mot standardstacken och agenternas kunskap.

## Konsekvenser

- Sajten kan hostas statiskt (vilken CDN som helst) utan server.
- Behövs serverlogik senare (t.ex. kontaktformulär) läggs `apps/api` och eventuellt `packages/shared` till enligt standarden, och den här ADR:en ersätts.
- Uppgradering till TS 7 och ESLint 10 är en uppföljning när plugin-stödet finns.
