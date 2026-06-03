---
name: taikai-integration
description: TAIKAI GraphQL and active hackathon filtering for te-kae. Use when working with TAIKAI hackathon data or ingest.
---

# TAIKAI Integration (te-kae)

te-kae uses **GraphQL** for TAIKAI hackathon list/detail during ingest and read paths.

## List active hackathons

`src/lib/taikai/graphql.ts` — `challenges(where: { isClosed: { equals: false } })`.

Provider: `src/lib/hackathons/providers/taikai.ts`.

## Detail

Loaded via GraphQL in the ingest pipeline; stored as JSON in Neon.

## External URL

`https://taikai.network/en/{orgSlug}/hackathons/{slug}`
