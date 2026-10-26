# Descripción general de la arquitectura de PatchWork

PatchWork es una SPA compartida de jardinería urbana donde colaboran las personas y los agentes de IA, construida con React 19, TypeScript estricto y Zustand para el estado global. No tiene backend: toda la lógica se ejecuta en el navegador y el estado se persiste en localStorage.

## Stack tecnológico

| Capa | Tecnología | Versión | Propósito |
|------|-----------|---------|-----------|
| Framework | React | 19.2.8 | UI con componentes funcionales |
| Lenguaje | TypeScript | ~6.0.3 | Tipado estricto (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) |
| Bundler | Vite | 8.2.2 | Servidor de desarrollo rápido y build de producción |
| Estado | Zustand | 5.0.15 | Store global con persistencia en localStorage |
| Enrutamiento | @arielgonzaguer/michi-router | 3.3.2 | Enrutamiento SPA ligero |
| Pruebas | Vitest + Testing Library | 4.1.11 / 16.3.3 | 135 tests: motor, store, UI, WebMCP |
| Linting | ESLint + typescript-eslint | 10.9.1 / 8.68.0 | Reglas estrictas con verificación de tipos |
| Formato | Prettier | 3.9.6 | Formato consistente |
| Despliegue | Netlify | — | SPA estática con redirección a index.html |

## Diagrama de capas

```
┌─────────────────────────────────────────────────────────┐
│                    Browser (Client)                      │
├─────────────────────────────────────────────────────────┤
│  WebMCP API (Chrome 149+ / ChatGPT desktop)             │
│  ┌───────────────────────────────────────────────────┐  │
│  │ registrarTools.ts → 10 WebMCP tools                │  │
│  └───────────────────────┬───────────────────────────┘  │
│                          │ reads/writes                  │
│  ┌───────────────────────▼───────────────────────────┐  │
│  │ Zustand Store (jardin.ts)                         │  │
│  │ beds[] │ tasks[] │ log[] │ gardenName │ sunHours  │  │
│  └───────────────────────┬───────────────────────────┘  │
│                          │ renders                       │
│  ┌───────────────────────▼───────────────────────────┐  │
│  │ React Components                                  │  │
│  │ App → RouterProvider → [Jardin, Calendario,       │  │
│  │        Diagnostico, Aprender]                     │  │
│  └───────────────────────┬───────────────────────────┘  │
│                          │ validates                     │
│  ┌───────────────────────▼───────────────────────────┐  │
│  │ MotorReglas (pure TS class)                       │  │
│  │ filter │ validate │ suggest │ diagnose            │  │
│  └───────────────────────┬───────────────────────────┘  │
│                          │ reads                         │
│  ┌───────────────────────▼───────────────────────────┐  │
│  │ Static Data                                       │  │
│  │ cultivos.ts (26 crops) │ problemas.ts (14 KB)     │  │
│  └───────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────┤
│  localStorage (patchwork-jardin-v1)                     │
└─────────────────────────────────────────────────────────┘
```

## Directorios del proyecto

| Directorio | Contenido | Archivos clave |
|------------|-----------|----------------|
| `src/clases/` | Motor de reglas (clase pura de TypeScript) | `MotorReglas.ts` |
| `src/componentes/` | Componentes de UI reutilizables (6) | `marco/`, `encabezado/`, `detalle-cultivo/`, `registro-actividad/`, `indicador-webmcp/`, `scroll-al-inicio/` |
| `src/datos/` | Catálogos estáticos | `cultivos.ts` (26 cultivos), `problemas.ts` (14 problemas) |
| `src/estilos/` | CSS global y temas | `global.css` (16 variables CSS, claro/oscuro) |
| `src/hooks/` | Hooks personalizados de React | `useWebmcp.ts` |
| `src/paginas/` | Páginas de la aplicación (4) | `jardin/`, `calendario/`, `diagnostico/`, `aprender/` |
| `src/store/` | Estado global de Zustand | `jardin.ts` (persistencia en localStorage) |
| `src/tests/` | Suite de pruebas (135 tests) | 9 archivos de tests |
| `src/tipos/` | Definiciones de tipos de TypeScript | `dominio.ts`, `jardin.ts`, `webmcp.d.ts` |
| `src/webmcp/` | Registro de herramientas WebMCP | `registrarTools.ts` (10 herramientas) |
| `scripts/` | Scripts de despliegue | `deploy-netlify.sh` |

## Decisiones arquitectónicas

**Sin backend**: Toda la lógica es determinista y se ejecuta en el cliente. No hay llamadas a LLM ni APIs externas. El motor de reglas evalúa la asociación de cultivos, el espaciamiento, los requisitos de sol y las temporadas de forma totalmente local.

**Persistencia local**: Zustand con el middleware `persist` sincroniza todo el estado en localStorage bajo la clave `patchwork-jardin-v1`. Esto significa que el huerto sobrevive a las recargas de la página, pero no se comparte entre dispositivos.

**WebMCP como capa de integración**: Las 10 herramientas WebMCP leen y escriben en el mismo store que la UI. Cuando un agente de IA ejecuta `design_bed`, la cuadrícula se actualiza en tiempo real para la persona. Esto es posible porque ambos comparten la misma instancia de Zustand.

**Motor de reglas separado**: `MotorReglas` es una clase pura, sin dependencias de React ni del store. Esto permite probar toda la lógica de negocio de forma aislada y reutilizarla tanto desde los componentes como desde las herramientas WebMCP.

## Referencias

- [Enrutamiento](./routing.md)
- [Flujo de datos](./data-flow.md)
- [Motor de reglas](../features/rules-engine.md)
- [Herramientas WebMCP](../features/webmcp-tools.md)
- [Store y datos](../backend/overview.md)
