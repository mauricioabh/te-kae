---
name: /post-implementation
description: Checklist de cierre después de implementar cualquier cambio
category: workflow
---

# /post-implementation — Checklist de cierre

## 1. Documentación

| Si cambió... | Actualizar... |
|--------------|---------------|
| `src/app/api/` (contrato) | `docs/TAIKAI_API.md` |
| `.env.example` | `docs/ENV.md` |
| `package.json` deps | `docs/TECH_STACK.md` |
| Nuevo command | `AGENTS.md` |

## 2. Calidad

```powershell
npm run typecheck
npm run lint
npm run build
```

## 3. Residuos

- Sin `console.log` de debug
- Sin secretos en código

## 4. Ship

- `/ship` para commit y PR
