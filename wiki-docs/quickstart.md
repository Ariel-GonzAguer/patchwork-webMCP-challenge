# PatchWork — Inicio rápido

PatchWork es una aplicación compartida de jardinería urbana donde las personas y los agentes de IA planifican, plantan y cuidan juntos; está construida con React 19, TypeScript estricto, michi-router y Zustand. Desarrollada para el [OpenAI WebMCP Challenge](https://webmcp.devpost.com).

**URL de producción**: https://patchwork-webmcp-challenge.netlify.app/

## Inicio rápido

```bash
# 1. Clone and install
git clone <repo-url>
cd patchwork
pnpm install

# 2. Start dev server
pnpm run dev

# 3. Verify (in another terminal)
pnpm test        # 135 tests
pnpm run build   # typecheck + build
```

## Stack

- **React 19** + **TypeScript** (estricto, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)
- **Vite 8** — bundler y servidor de desarrollo
- **Zustand 5** — estado global persistido en localStorage
- **michi-router** — enrutamiento SPA ligero
- **Vitest + Testing Library** — 135 tests
- **Netlify** — despliegue estático

## Mapa de documentación

### Arquitectura

| Documento | Contenido |
|-----------|-----------|
| [Descripción general](./architecture/overview.md) | Stack, capas, directorios, decisiones arquitectónicas |
| [Enrutamiento](./architecture/routing.md) | Rutas, navegación, redirección SPA |
| [Flujo de datos](./architecture/data-flow.md) | 6 flujos de datos con diagramas ASCII |

### Componentes

| Documento | Contenido |
|-----------|-----------|
| [Descripción general](./components/overview.md) | Inventario de 11 componentes, grafo de dependencias, consumo del store |
| [Patrones](./components/patterns.md) | Convenciones, shell de maquetación, accesibilidad, temas, diseño responsivo |

### Funciones destacadas

| Documento | Contenido |
|-----------|-----------|
| [Herramientas WebMCP](./features/webmcp-tools.md) | Las 10 herramientas WebMCP: esquemas, validaciones, ejemplos |
| [Motor de reglas](./features/rules-engine.md) | MotorReglas: filtrar, validar, sugerir, diagnosticar |
| [Diagnóstico](./features/diagnosis.md) | Sistema de diagnóstico: 12 síntomas, 14 problemas, algoritmo de confianza |

### Seguridad

| Documento | Contenido |
|-----------|-----------|
| [Implementación](./security/implementation.md) | Modelo de seguridad, CSP, sin secretos |
| [Cabeceras](./security/headers.md) | Detalle de cada cabecera HTTP |
| [Validaciones](./security/validations.md) | Validación de entradas en el motor y en WebMCP |

### Despliegue

| Documento | Contenido |
|-----------|-----------|
| [Plataforma](./deployment/platform.md) | Configuración de Netlify, flujo de despliegue, caché |
| [Solución de problemas](./deployment/troubleshooting.md) | 8 errores comunes con soluciones |

### Desarrollo

| Documento | Contenido |
|-----------|-----------|
| [Pruebas](./development/testing.md) | 135 tests en 9 archivos, stack, comandos |
| [Linting](./development/linting.md) | ESLint + Prettier, configuración |
| [Flujo de trabajo](./development/workflow.md) | Configuración, comandos, convenciones |

### Otros

| Documento | Contenido |
|-----------|-----------|
| [Utilidades](./utils/overview.md) | Dependencias, funciones auxiliares |
| [Documentación](./docs/overview.md) | Documentación existente, convenciones |

## Funciones destacadas

- **[Herramientas WebMCP](./features/webmcp-tools.md)**: 10 herramientas que permiten a un agente de IA interactuar con el huerto mediante el estándar W3C WebMCP. El agente y la persona comparten el mismo store en tiempo real.

- **[Motor de reglas](./features/rules-engine.md)**: clase pura de TypeScript que valida la asociación de cultivos, el espaciamiento, los requisitos de sol y las temporadas. Algoritmo de puntuación para las sugerencias de siembra.

- **[Sistema de diagnóstico](./features/diagnosis.md)**: motor de diagnóstico que identifica 14 problemas de plantas a partir de 12 síntomas, con puntajes de confianza y acciones recomendadas.

## Las 10 herramientas WebMCP

| Herramienta | Tipo | Propósito |
|-------------|------|-----------|
| `list_crops` | lectura | Buscar cultivos por filtros |
| `get_garden_state` | lectura | Estado actual del huerto |
| `design_bed` | escritura | Añadir o quitar cultivos con validación |
| `suggest_plan` | lectura | Plan de siembra por temporada |
| `log_task` | escritura | Añadir tareas de cuidado |
| `diagnose_issue` | lectura | Diagnosticar problemas por síntomas |
| `get_plant_photo` | lectura | Devolver la foto subida como data URL para que el agente con visión evalúe la salud de la planta |
| `complete_task` | escritura | Marcar una tarea del calendario como completada (idempotente) |
| `update_garden_settings` | escritura | Cambiar el nombre del huerto y/o las horas de sol diarias |
| `undo_last_change` | escritura | Deshacer el último cambio de diseño del lienzo (historial de 10 pasos) |
