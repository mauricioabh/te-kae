# Tech Stack — te-kae

## Frontend

- Next.js 16 (App Router)
- React 19
- TypeScript (strict)
- Tailwind CSS 4

## Backend (BFF)

- Next.js Route Handlers
- TAIKAI GraphQL — public read for hackathon list/detail
- Neon Postgres — persisted ingest runs and hackathon payloads

## Integrations

- **TAIKAI GraphQL** — active hackathons (`isClosed: false`)
- **Hack Club, MLH, lablab** — multi-source ingest (ScraperAPI where needed)

## Utilities

- Zod — request validation
- isomorphic-dompurify — HTML sanitization
- clsx + tailwind-merge — `cn()` helper
- Drizzle ORM — Postgres access

## Deployment

- Vercel (recommended)

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run typecheck` — TypeScript check
- `npm run lint` — ESLint
