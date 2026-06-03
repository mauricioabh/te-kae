---
name: nextjs-app-router-patterns
description: Next.js App Router conventions for Server/Client components, Route Handlers, metadata, and revalidation. Use for pages, layouts, and API routes in te-kae.
---

# Next.js App Router Patterns (te-kae)

## Server vs Client

- Server Component by default
- `"use client"` only for state, effects, events, browser APIs
- Push client boundaries to leaf components (e.g. ingest button)

## Data fetching

- Server Components read from `loadHackathonsFromDb()` or BFF helpers
- BFF Route Handlers at `src/app/api/hackathons/` for ingest and JSON APIs
- Use `dynamic = "force-dynamic"` on home when showing latest ingest time

## Route Handlers (BFF)

```typescript
export async function GET() {
  const data = await loadHackathonsFromDb();
  return NextResponse.json({ success: true, data });
}
```
