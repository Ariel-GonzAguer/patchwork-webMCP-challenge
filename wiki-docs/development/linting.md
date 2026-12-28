# Linting y calidad de código

PatchWork usa Oxlint para el linting y Oxfmt para el formateo. Ambas herramientas están configuradas para mantener un código coherente y con tipos estrictos.

## Oxlint

**Archivo**: `.oxlintrc.json`
**Versión**: 1.100.0

### Configuración base

| Configuración | Valor | Propósito |
|--------|--------|---------|
| `plugins` | `typescript`, `unicorn`, `oxc`, `react` | Plugins integrados habilitados |
| `categories.correctness` | `error` | Reglas de corrección como errores |
| `env` | `browser`, `es2022` | Globales del navegador y ECMAScript 2022 |
| `options.typeAware` | `true` | Reglas que requieren información de tipos (usa `oxlint-tsgolint`) |
| `options.reportUnusedDisableDirectives` | `warn` | Avisa de directivas de desactivación sin uso |

### Reglas personalizadas

| Regla | Severidad | Propósito |
|-------|-----------|-----------|
| `react/react-in-jsx-scope` | `off` | El runtime automático de JSX no necesita `React` en ámbito |
| `react/rules-of-hooks` | `error` | Reglas de hooks de React |
| `react/exhaustive-deps` | `warn` | Dependencias de hooks |
| `react/only-export-components` | `warn` (con `allowConstantExport: true`) | Compatibilidad con recarga en caliente |
| `typescript/require-await` | `error` | Funciones `async` sin `await` |

### Globales

| Ámbito | Globales |
|-------|---------|
| `src/**/*.{ts,tsx}` | `browser`, `es2022` |
| `src/tests/**/*.{ts,tsx}` | `browser`, `es2022`, `node` |

### Archivos ignorados

- `dist/**`
- `node_modules/**`
- `coverage/**`
- `.netlify/**`
- `scripts/**`
- `docs/**`
- `*.config.js`
- `*.config.ts`

### Verificación de tipos

Oxlint usa `oxlint-tsgolint` (7.1.2000) cuando `options.typeAware` está activado en `.oxlintrc.json`. Esto habilita las reglas que requieren información de tipos de TypeScript, como `no-floating-promises` o `await-thenable`.

## Oxfmt

**Archivo**: `.oxfmtrc.json`
**Versión**: 0.85.0

Oxfmt se usa para un formateo consistente. La configuración mantiene el estilo del proyecto:

| Opción | Valor |
|--------|-------|
| `semi` | `true` |
| `singleQuote` | `true` |
| `trailingComma` | `all` |
| `printWidth` | `80` |
| `tabWidth` | `2` |
| `useTabs` | `false` |
| `arrowParens` | `always` |
| `endOfLine` | `lf` |
| `bracketSpacing` | `true` |

`ignorePatterns` excluye `node_modules`, `dist`, `coverage`, `.netlify`, `pnpm-lock.yaml`, `package-lock.json` y `*.md`.

## Comandos

| Comando | Descripción |
|---------|-------------|
| `pnpm run lint` | Ejecuta Oxlint en todo el proyecto |
| `pnpm run lint:fix` | Ejecuta Oxlint con corrección automática |
| `pnpm run format:check` | Verifica que los archivos estén formateados con Oxfmt |
| `pnpm run format:fix` | Formatea todos los archivos con Oxfmt |

## Integración con el despliegue

El script `deploy:netlify` ejecuta el linting y el formateo como parte del pipeline:

```json
"deploy:netlify": "pnpm audit && pnpm lint && pnpm format:fix && pnpm test && bash scripts/deploy-netlify.sh"
```

Orden: audit → lint → format → test → deploy.

## Referencias

- [Pruebas](./testing.md)
- [Flujo de desarrollo](./workflow.md)
- Archivos fuente: `.oxlintrc.json`, `.oxfmtrc.json`
