# te-kae

Aggregated viewer for **active online** hackathons. Data is stored in **Neon Postgres** after you click **Actualizar datos**.

| Source | Method |
|--------|--------|
| TAIKAI | GraphQL |
| Hack Club | Public API |
| MLH / lablab | ScraperAPI + HTML parse |

## Setup

```powershell
copy .env.example .env.local
npm install
npm run dev
```

Required in `.env.local`:

- `DATABASE_URL` — Neon (proyecto `tekae` en tu cuenta)
- `SCRAPER_API_KEY` — for MLH and lablab

## Usage

1. Open http://localhost:3000
2. Click **Actualizar datos** (scrapes all sources, saves to DB)
3. Grid shows last update time in the header

## Neon

Proyecto **tekae** en Neon. Tablas: `ingestion_run`, `hackathon`.

## Scripts

`npm run dev` · `npm run build` · `npm run typecheck`

See [`docs/ENV.md`](docs/ENV.md).
