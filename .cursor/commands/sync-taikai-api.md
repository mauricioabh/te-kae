# Sync TAIKAI GraphQL

Valida consultas GraphQL de TAIKAI y documenta en `docs/TAIKAI_API.md`.

## Prerrequisitos

- `TAIKAI_GRAPHQL_URL` configurado (o default)

## Probar

- `GET /api/hackathons` — lista desde Neon (tras ingest)
- `POST /api/hackathons/ingest` — recargar fuentes

## Referencia

- `src/lib/taikai/graphql.ts`
- `src/lib/hackathons/providers/taikai.ts`
