# Setup MCPs Command

## Rol

Configurar MCPs del proyecto te-kae en Cursor.

## MCPs para te-kae

- **TAIKAI** — `https://mcp.taikai.network/mcp` (hackathons, registro, proyectos)
- **GitHub** — PRs y repos
- **Vercel** — deploy

## Crear `.cursor/mcp.json`

Ver `.cursor/mcp.example.json`. Copiar y llenar keys:

- `GITHUB_PERSONAL_ACCESS_TOKEN` — github.com → Settings → Developer settings → PAT
- `VERCEL_TOKEN` — vercel.com → Settings → Tokens

TAIKAI MCP usa OAuth del usuario (conectar desde taikai.network/settings → applications).

## .gitignore

```
.cursor/mcp.json
```

`.cursor/mcp.example.json` SÍ va al repo.
