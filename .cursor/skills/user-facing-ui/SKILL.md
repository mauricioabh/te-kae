---
name: user-facing-ui
description: Keep te-kae UI free of architecture, env vars, and internal stack names. Use when editing pages, components, or user-visible error messages.
---

# User-facing UI (te-kae)

## Rule

Never expose implementation details in the web app.

## Do not show

- Environment variable names or `.env` files
- GraphQL, BFF, ScraperAPI, SDK names
- Raw API/HTTP error strings from backends

## Do show

- Plain-language actions and errors
- `toUserMessage()` from `src/lib/userMessages.ts` for mapped errors

## Reference

See `.cursor/rules/ui-user-facing.mdc`.
