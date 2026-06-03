---
name: api-design-principles
description: BFF REST design over upstream data sources for te-kae. Use when designing or reviewing API routes.
---

# API Design (te-kae BFF)

## Principles

- Browser never calls TAIKAI GraphQL or ScraperAPI directly
- BFF normalizes upstream responses into stable JSON shapes
- Consistent envelope: `{ success: boolean, data?: T, error?: string }`

## Routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/hackathons` | GET | All active hackathons |
| `/api/hackathons/[id]` | GET | Detail + external URL |
| `/api/hackathons/ingest` | POST | Refresh sources and persist |

## Validation

- Zod schemas for POST bodies
- 400 for invalid input

## Errors

- Log server-side; return generic messages to client via `toUserMessage()`
