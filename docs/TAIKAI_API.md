# Data sources — te-kae

## Storage

Neon Postgres: `ingestion_run`, `hackathon` (payload JSON per item).

Ingest: `POST /api/hackathons/ingest` (button on home). No cron.

Read: `loadHackathonsFromDb()` — latest successful ingest.

## Sources

| Source | Provider |
|--------|----------|
| TAIKAI | `providers/taikai.ts` |
| Hack Club | `providers/hackclub.ts` |
| MLH | `providers/mlh.ts` + ScraperAPI |
| lablab | `providers/lablab.ts` + ScraperAPI |

Filters: active + online only (`filters.ts`).

## TAIKAI GraphQL

List/detail queries live in `src/lib/taikai/graphql.ts`.

External URL pattern: `https://taikai.network/en/{orgSlug}/hackathons/{slug}`
