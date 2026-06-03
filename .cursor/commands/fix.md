---
name: /fix
description: Diagnostica y corrige un bug de manera sistemática
category: workflow
---

# /fix — Corregir un bug

## 1. Entender

- Error, capa (UI, BFF, GraphQL, ingest, Neon)

## 2. Reproducir

```powershell
npm run dev
npm run typecheck
npm run lint
```

## 3. Corregir

- Cambio mínimo; sin refactor innecesario

## 4. Verificar

```powershell
npm run typecheck
npm run lint
```

Actualizar `docs/TAIKAI_API.md` o `docs/ENV.md` si cambia contrato o env.
