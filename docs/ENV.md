# Environment Variables — te-kae

Copy `.env.example` to `.env.local` and fill values.

## Required

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Neon Postgres connection string ([Neon console](https://console.neon.tech)) |
| `SCRAPER_API_KEY` | [ScraperAPI](https://www.scraperapi.com/) for MLH + lablab |

## Optional

| Variable | Default |
|----------|---------|
| `TAIKAI_GRAPHQL_URL` | TAIKAI GraphQL API |
| `HACKCLUB_EVENTS_URL` | Hack Club upcoming API |
| `MLH_EVENTS_URL` | MLH season events page |
| `LABLAB_HACKATHONS_URL` | lablab list page |
| `NEXT_PUBLIC_APP_URL` | App base URL |

## Actualización de datos

- No hay cron: el usuario pulsa **Actualizar datos** en la home.
- `POST /api/hackathons/ingest` recarga las fuentes y guarda en Neon.
- La home muestra la **última actualización** (fecha/hora).

Never commit `.env.local`.
