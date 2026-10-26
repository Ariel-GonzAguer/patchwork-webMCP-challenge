# Despliegue en Netlify

PatchWork se despliega como un sitio estático en Netlify. No hay servidor — Vite genera un bundle estático en `dist/` y Netlify lo sirve desde su CDN.

## Configuración

**Archivo**: `netlify.toml`

| Parámetro | Valor | Descripción |
|-----------|-------|-------------|
| Comando de build | `pnpm build` | Ejecuta `tsc && tsc -p tsconfig.node.json && vite build` |
| Directorio de publicación | `dist` | Directorio de salida de Vite |
| Versión de Node | `22` | Versión de Node para el build |

## Flujo de despliegue

```
Developer pushes to main
  │
  ▼
Netlify detects repo change
  │
  ▼
Build: pnpm build
  ├─ tsc (typecheck src/)
  ├─ tsc -p tsconfig.node.json (typecheck configs)
  └─ vite build (bundle to dist/)
  │
  ▼
Netlify publishes dist/ to its CDN
  │
  ├─ Applies security headers (netlify.toml)
  ├─ Applies SPA redirect (/* → /index.html)
  └─ Serves assets with immutable cache
```

## Redirección SPA

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

Esto permite que `michi-router` gestione todas las rutas en el cliente. Cuando un usuario recarga en `/calendario`, Netlify sirve `index.html` y el router renderiza `<Calendario />`.

## Caché de recursos

Vite genera recursos con hashes en sus nombres (por ejemplo, `assets/index-abc123.js`). Netlify los sirve con `Cache-Control: public, max-age=31536000, immutable`, lo que permite un caché indefinido. Cada despliegue genera nuevos hashes, invalidando la caché automáticamente.

El HTML (`index.html`) se sirve con `Cache-Control: public, max-age=0, must-revalidate` para que siempre se compruebe si hay una versión nueva.

## Variables de entorno

PatchWork no usa variables de entorno en producción. No hay claves de API ni secretos. El único uso de variables de entorno está en el script de despliegue local:

| Variable | Dónde | Propósito |
|----------|-------|---------|
| `NETLIFY_SITE_ID` | `.env.local` (local) | ID del sitio de Netlify para el despliegue manual |
| `NETLIFY` | Script de build | Indicador del contexto de build de Netlify |

## Script de despliegue manual

`scripts/deploy-netlify.sh` permite el despliegue manual desde la máquina del desarrollador:

```bash
#!/usr/bin/env bash
set -euo pipefail

# Load NETLIFY_SITE_ID if present
[ -f .env.local ] && source .env.local

# Verify tools
command -v pnpm >/dev/null || { echo "pnpm not found"; exit 1; }
command -v netlify >/dev/null || { echo "netlify CLI not found"; exit 1; }

# Build
NETLIFY=1 pnpm run build

# Deploy
if [ -n "${NETLIFY_SITE_ID:-}" ]; then
  netlify deploy --prod --site "$NETLIFY_SITE_ID"
else
  netlify deploy --prod
fi
```

**Requisitos**: `pnpm` y la CLI de `netlify` instaladas globalmente.

## URL de producción

https://patchwork-webmcp-challenge.netlify.app/

## Comandos de despliegue

| Comando | Contexto | Descripción |
|---------|---------|-------------|
| `pnpm run deploy:netlify` | Local | Auditoría + lint + formato + pruebas + despliegue manual |
| `bash scripts/deploy-netlify.sh` | Local | Solo build + despliegue (sin comprobaciones) |
| Push a `main` | CI/CD | Despliegue automático de Netlify mediante integración con git |

## Referencias

- [Cabeceras de seguridad](../security/headers.md)
- [Solución de problemas](./troubleshooting.md)
- [Linting y calidad](../development/linting.md)
- Archivos fuente: `netlify.toml`, `scripts/deploy-netlify.sh`
