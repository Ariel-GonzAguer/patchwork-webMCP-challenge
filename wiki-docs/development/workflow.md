# Flujo de desarrollo

## Requisitos previos

| Tool | Versión mínima | Propósito |
|------|----------------|---------|
| Node.js | 22 | Runtime |
| pnpm | 9+ | Gestor de paquetes |
| Git | 2.x | Control de versiones |

## Configuración inicial

```bash
git clone <repo-url>
cd patchwork
pnpm install
pnpm run dev
```

El servidor de desarrollo de Vite se inicia en `http://localhost:5173` (o en el siguiente puerto disponible).

## Comandos disponibles

| Comando | Descripción | Cuándo usarlo |
|---------|-------------|-------------|
| `pnpm run dev` | Servidor de desarrollo con HMR | Desarrollo local |
| `pnpm run build` | Verificación de tipos + build de producción | Comprobar que compila |
| `pnpm run preview` | Sirve el build de producción en local | Probar el build local |
| `pnpm test` | Ejecuta los 135 tests | Verificar los cambios |
| `pnpm run lint` | Ejecuta ESLint | Verificar la calidad |
| `pnpm run lint:fix` | ESLint con corrección automática | Corregir avisos |
| `pnpm run format:check` | Comprueba el formateo con Prettier | Antes del commit |
| `pnpm run format:fix` | Formatea con Prettier | Corregir el formateo |
| `pnpm run deploy:netlify` | Pipeline completo + despliegue | Desplegar en producción |

## Flujo típico

```
1. pnpm run dev          ← start dev server
2. Make changes
3. pnpm test             ← verify tests pass
4. pnpm run build        ← verify typecheck + build
5. pnpm run lint         ← verify linting
6. Git commit + push
7. Netlify auto-deploy   ← (or pnpm run deploy:netlify for manual)
```

## Estructura de los archivos fuente

```
src/
├── main.tsx              ← Entry point (ReactDOM.createRoot)
├── App.tsx               ← Router + WebMCP hook
├── clases/
│   └── MotorReglas.ts    ← Rules engine (pure logic)
├── componentes/
│   ├── detalle-cultivo/  ← Crop detail card
│   ├── encabezado/       ← Header with navigation
│   ├── indicador-webmcp/ ← WebMCP status badge
│   ├── marco/            ← Layout shell
│   ├── registro-actividad/ ← Activity log
│   └── scroll-al-inicio/ ← Scroll to top on navigation
├── datos/
│   ├── cultivos.ts       ← 26-crop catalog
│   └── problemas.ts      ← 14-problem KB
├── estilos/
│   └── global.css        ← Themes, CSS variables, reset
├── hooks/
│   └── useWebmcp.ts      ← WebMCP registration hook
├── paginas/
│   ├── calendario/       ← Tasks page
│   ├── diagnostico/      ← Diagnosis page
│   ├── aprender/         ← WebMCP docs page
│   └── jardin/           ← Main garden page
├── store/
│   └── jardin.ts         ← Zustand store (persist to localStorage)
├── tests/
│   ├── setup.ts          ← Testing Library setup
│   ├── smoke.test.ts     ← Sanity check
│   ├── datos.test.ts     ← Data tests
│   ├── motor-reglas.test.ts ← Engine tests
│   ├── jardin-store.test.ts ← Store tests
│   ├── jardin-ui.test.tsx   ← Garden UI tests
│   ├── diagnostico-ui.test.tsx ← Diagnosis UI tests
│   └── webmcp-tools.test.ts   ← WebMCP tests
├── tipos/
│   ├── dominio.ts        ← Domain types and enums
│   ├── jardin.ts         ← Store types and grid constants
│   ├── webmcp.d.ts       ← WebMCP API declarations
│   └── vite-env.d.ts     ← Vite types reference
└── webmcp/
    └── registrarTools.ts ← 10 WebMCP tool registration
```

## Convenciones

- **Nombres de archivos**: español en kebab-case (`detalle-cultivo/`, `registro-actividad/`)
- **Nombres de componentes**: PascalCase en inglés (`DetalleCultivo`, `RegistroActividad`)
- **Nombres de variables/funciones**: camelCase en español (`manejarClicCelda`, `buscarCultivo`)
- **Tipos**: PascalCase en español (`EstadoJardin`, `Colocacion`, `Cultivo`)
- **CSS**: nombres de clases en español (`.celda`, `.camas`, `.aviso`)
- **Tests**: sufijo `.test.ts` o `.test.tsx`, descripciones en español

## Referencias

- [Pruebas](./testing.md)
- [Linting](./linting.md)
- [Arquitectura](../architecture/overview.md)
