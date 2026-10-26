# Cabeceras HTTP de seguridad

Todas las cabeceras de seguridad se configuran en `netlify.toml` y las aplica el CDN de Netlify en cada respuesta.

## Configuración completa

```toml
# Cache for hashed assets (Vite generates hashed filenames)
[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

# Security headers + no-cache for HTML
[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "SAMEORIGIN"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Strict-Transport-Security = "max-age=63072000; includeSubDomains; preload"
    Permissions-Policy = "camera=(), microphone=(), geolocation=()"
    Content-Security-Policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
    Cache-Control = "public, max-age=0, must-revalidate"
```

## Detalle de las cabeceras

### X-Frame-Options

| Campo | Valor |
|-------|-------|
| Valor | `SAMEORIGIN` |
| Propósito | Impide que la página se incruste en iframes de otros orígenes |
| Protege contra | Clickjacking |

### X-Content-Type-Options

| Campo | Valor |
|-------|-------|
| Valor | `nosniff` |
| Propósito | Obliga al navegador a respetar el Content-Type declarado |
| Protege contra | El "sniffing" de tipos MIME (p. ej., tratar un .txt como .html) |

### Referrer-Policy

| Campo | Valor |
|-------|-------|
| Valor | `strict-origin-when-cross-origin` |
| Propósito | Envía la URL completa como referrer solo en peticiones del mismo origen |
| Protege contra | La fuga de URLs internas hacia sitios externos |

### Strict-Transport-Security (HSTS)

| Campo | Valor |
|-------|-------|
| Valor | `max-age=63072000; includeSubDomains; preload` |
| Propósito | Fuerza HTTPS durante 2 años (63072000 segundos), incluidos los subdominios |
| Protege contra | SSL stripping, ataques de degradación |
| Nota | `preload` permite la inclusión en las listas de precarga HSTS de los navegadores |

### Permissions-Policy

| Campo | Valor |
|-------|-------|
| Valor | `camera=(), microphone=(), geolocation=()` |
| Propósito | Desactiva el acceso a la cámara, el micrófono y la geolocalización |
| Protege contra | El acceso no autorizado al hardware del dispositivo |
| Nota | PatchWork no necesita estos permisos |

### Content-Security-Policy

| Directiva | Valor | Propósito |
|-----------|-------|---------|
| `default-src` | `'self'` | Política predeterminada: solo el mismo origen |
| `script-src` | `'self'` | Solo scripts del mismo origen |
| `style-src` | `'self' 'unsafe-inline'` | Estilos propios + inline (React necesita estilos inline) |
| `img-src` | `'self' data:` | Imágenes propias + URIs de datos (favicon SVG) |
| `font-src` | `'self'` | Solo fuentes del mismo origen |
| `connect-src` | `'self'` | Solo fetch/XHR del mismo origen (sin APIs externas) |
| `object-src` | `'none'` | Sin plugins (Flash, Java, incrustaciones PDF) |
| `base-uri` | `'self'` | Impide cambios en la URL base |
| `form-action` | `'self'` | Los formularios solo pueden enviarse al mismo origen |
| `frame-ancestors` | `'none'` | No puede incrustarse en ningún iframe |

### Cache-Control (assets)

| Campo | Valor |
|-------|-------|
| Ámbito | `/assets/*` |
| Valor | `public, max-age=31536000, immutable` |
| Propósito | Caché indefinido para los assets con hash (Vite genera nombres únicos por build) |

### Cache-Control (HTML)

| Campo | Valor |
|-------|-------|
| Ámbito | `/*` (todo, incluido index.html) |
| Valor | `public, max-age=0, must-revalidate` |
| Propósito | Siempre revalidar con el servidor para recibir el HTML actualizado tras el despliegue |

## Orden de precedencia

En Netlify, las cabeceras más específicas tienen prioridad. La regla `/assets/*` va antes de `/*` para que los assets hereden la caché immutable en lugar de la no-caché del HTML.

## Referencias

- [Implementación de seguridad](./implementation.md)
- [Despliegue en Netlify](../deployment/platform.md)
- Archivo fuente: `netlify.toml`
