# Linting y calidad de código

PatchWork usa ESLint con typescript-eslint para el linting y Prettier para el formateo. Ambas herramientas están configuradas para mantener un código coherente y con tipos estrictos.

## ESLint

**Archivo**: `eslint.config.js` (formato de configuración flat)

### Configuración base

| Configuración | Origen | Propósito |
|--------|--------|---------|
| `js.configs.recommended` | `@eslint/js` | Reglas recomendadas de JavaScript |
| `tseslint.configs.recommendedTypeChecked` | `typescript-eslint` | Reglas recomendadas con verificación de tipos |
| `tseslint.configs.stylisticTypeChecked` | `typescript-eslint` | Reglas de estilo con verificación de tipos |

### Plugins

| Plugin | Versión | Propósito |
|--------|---------|---------|
| `eslint-plugin-react-hooks` | 7.1.1 | Reglas de hooks de React (exhaustive-deps, rules-of-hooks) |
| `eslint-plugin-react-refresh` | 0.5.5 | Verifica que los componentes sean compatibles con la recarga en caliente |

### Reglas personalizadas

```js
// For src/**/*.{ts,tsx} files
{
  ...reactHooks.configs.recommended.rules,
  'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
}
```

### Globales

| Ámbito | Globales |
|-------|---------|
| `src/**/*.{ts,tsx}` | `browser`, `es2022` |
| `src/tests/**/*.{ts,tsx}` | `browser`, `node` |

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

ESLint usa `parserOptions.projectService` para acceder a la información de tipos de TypeScript. Esto habilita reglas como:
- `@typescript-eslint/no-unsafe-assignment`
- `@typescript-eslint/no-unsafe-member-access`
- `@typescript-eslint/no-floating-promises`

## Prettier

**Versión**: 3.9.6

Prettier se usa para un formateo consistente. No tiene un archivo de configuración explícito: usa los valores predeterminados.

## Comandos

| Comando | Descripción |
|---------|-------------|
| `pnpm run lint` | Ejecuta ESLint en todo el proyecto |
| `pnpm run lint:fix` | Ejecuta ESLint con corrección automática |
| `pnpm run format:check` | Verifica que los archivos estén formateados con Prettier |
| `pnpm run format:fix` | Formatea todos los archivos con Prettier |

## Integración con el despliegue

El script `deploy:netlify` ejecuta el linting y el formateo como parte del pipeline:

```json
"deploy:netlify": "pnpm audit && pnpm lint && pnpm format:fix && pnpm test && bash scripts/deploy-netlify.sh"
```

Orden: audit → lint → format → test → deploy.

## Referencias

- [Pruebas](./testing.md)
- [Flujo de desarrollo](./workflow.md)
- Archivo fuente: `eslint.config.js`
