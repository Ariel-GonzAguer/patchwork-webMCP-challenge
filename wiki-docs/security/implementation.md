# Implementación de seguridad en PatchWork

PatchWork es una SPA estática sin backend, lo que reduce de forma significativa la superficie de ataque. No hay autenticación, ni bases de datos, ni llamadas a APIs externas. La seguridad se centra en las cabeceras HTTP, las políticas de contenido y la validación de entradas.

## Modelo de seguridad

```
┌─────────────────────────────────────────────┐
│              Browser (Client)               │
├─────────────────────────────────────────────┤
│  Netlify CDN                                 │
│  ├─ Security headers (CSP, HSTS, etc.)      │
│  ├─ Immutable cache for hashed assets       │
│  └─ No-cache for HTML                       │
├─────────────────────────────────────────────┤
│  React Application                           │
│  ├─ Input validation in MotorReglas         │
│  ├─ Input validation in WebMCP tools        │
│  ├─ No secrets in code                      │
│  └─ No external API calls                   │
├─────────────────────────────────────────────┤
│  localStorage                                │
│  └─ Only garden data (non-sensitive)        │
└─────────────────────────────────────────────┘
```

## Medidas implementadas

### 1. Cabeceras HTTP de seguridad

Configuradas en `netlify.toml` para todas las rutas:

| Cabecera | Valor | Propósito |
|--------|-------|---------|
| `X-Frame-Options` | `SAMEORIGIN` | Impide el clickjacking |
| `X-Content-Type-Options` | `nosniff` | Impide el sniffing de tipos MIME |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limita la información del referrer |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | Fuerza HTTPS durante 2 años |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Desactiva permisos innecesarios |
| `Content-Security-Policy` | *(ver abajo)* | Restringe los orígenes de los recursos |

### 2. Política de seguridad de contenidos (CSP)

```
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline';
img-src 'self' data:;
font-src 'self';
connect-src 'self';
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'none'
```

| Directiva | Valor | Propósito |
|-----------|-------|---------|
| `default-src` | `'self'` | Solo recursos del mismo origen |
| `script-src` | `'self'` | Solo scripts propios |
| `style-src` | `'self' 'unsafe-inline'` | Estilos propios + inline (requerido por React) |
| `img-src` | `'self' data:` | Imágenes propias + URIs de datos (favicon SVG) |
| `connect-src` | `'self'` | Sin llamadas a APIs externas |
| `object-src` | `'none'` | Sin plugins (Flash, Java) |
| `frame-ancestors` | `'none'` | No puede incrustarse (anti-clickjacking) |

### 3. Validación de entradas

**En `MotorReglas.validarColocacion()`**:
- Verifica que crop_id exista en el catálogo
- Verifica que las coordenadas estén dentro de los límites de la cuadrícula
- Verifica que la celda no esté ocupada

**En `registrarTools.ts` (tools WebMCP)**:
- `design_bed`: valida que la cama esté en [1,2], el modo en ['add','remove'], que placements no esté vacío y tenga como máximo 24 elementos, que crop_id exista y que las coordenadas sean enteros dentro de los límites; lleva la annotation `consequentialHint`
- `log_task`: valida que type esté en TIPOS_TAREA, que crop_id exista si se proporciona, trunca note a 200 caracteres y que due_day sea un entero >= 0; lleva la annotation `consequentialHint`
- `diagnose_issue`: filtra los síntomas no válidos del array recibido
- `list_crops`: usa `esEntero()` para validar los rangos de sun_hours y min_space_cm
- `get_garden_state`: solo lectura, pero devuelve datos del estado; lleva la annotation `untrustedContentHint`
- `get_plant_photo`: no muta el store; está anotado como `readOnlyHint` + `untrustedContentHint` porque devuelve una imagen arbitraria del usuario

### 4. Sin secretos en el código

- Sin variables de entorno con secretos
- Sin claves de API hardcodeadas
- Sin llamadas a servicios externos
- El único almacenamiento es localStorage con datos no sensibles del huerto

### 5. Caché segura

```toml
# Hashed assets (Vite generates hashed filenames)
[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31530000, immutable"

# HTML (always revalidate)
[[headers]]
  for = "/*"
  [headers.values]
    Cache-Control = "public, max-age=0, must-revalidate"
```

Los archivos estáticos de Vite llevan un hash en su nombre (p. ej., `index-abc123.js`), por lo que pueden cachearse de forma indefinida. El HTML siempre se revalida para recibir las actualizaciones después de un despliegue.

## Superficie de ataque reducida

| Vector común | Estado en PatchWork |
|--------------|-------------------|
| SQL Injection | No aplica (no hay base de datos) |
| XSS vía API | No aplica (no hay API de servidor) |
| CSRF | No aplica (no hay sesiones de servidor) |
| Hijacking de sesión | No aplica (no hay autenticación) |
| Inyección de dependencias | Mitigada por la CSP estricta |
| Clickjacking | Mitigado por X-Frame-Options + frame-ancestors |

## Consideraciones

- Los datos de localStorage no son sensibles (solo la configuración del huerto)
- WebMCP opera dentro del sandbox del navegador: el agente no tiene acceso a otros sitios
- La CSP bloquearía cualquier intento de cargar scripts externos o hacer fetch a dominios no autorizados

## Referencias

- [Cabeceras HTTP](./headers.md)
- [Validaciones](./validations.md)
- [Despliegue](../deployment/platform.md)
- Archivo fuente: `netlify.toml`
