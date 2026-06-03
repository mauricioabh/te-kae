---
name: vercel-react-best-practices
description: React and Next.js performance patterns for te-kae — dense grids, parallel fetching, minimal client JS.
---

# Vercel React Best Practices (te-kae)

## Critical

- **Parallel fetch**: `Promise.all` for independent server requests during ingest
- **Direct imports**: avoid barrel files for heavy modules

## Grid / list

- Server-render hackathon grid; cards as Server Components where possible
- Use `next/image` for cover/card images with `sizes` appropriate to dense grid

## API routes

- Start promises early, await late in ingest handlers

## Bundle

- Keep ScraperAPI keys and DB access server-only (never import in client components)
