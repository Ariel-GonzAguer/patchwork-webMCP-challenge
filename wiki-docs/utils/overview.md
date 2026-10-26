# Utilidades y librerías

PatchWork usa un conjunto mínimo de dependencias. No hay carpeta `src/utils/` ni `src/lib/` — la lógica está organizada en `clases/` (motor de reglas), `datos/` (catálogos) y `store/` (estado).

## Dependencias de producción

| Paquete | Versión | Propósito | Dónde se usa |
|---------|---------|---------|------------|
| `react` | 19.2.8 | Framework de UI | Todos los componentes |
| `react-dom` | 19.2.8 | Renderizado del DOM | `main.tsx` |
| `zustand` | 5.0.15 | Estado global con persistencia | `store/jardin.ts` |
| `@arielgonzaguer/michi-router` | 3.3.2 | Enrutamiento SPA ligero | `App.tsx`, `Encabezado`, `ScrollAlInicio` |

## Dependencias de desarrollo

| Paquete | Versión | Propósito |
|---------|---------|---------|
| `typescript` | ~6.0.3 | Compilador de TypeScript |
| `vite` | 8.2.2 | Bundler y servidor de desarrollo |
| `@vitejs/plugin-react` | 6.1.1 | Plugin de React para Vite |
| `vitest` | 4.1.11 | Ejecutor de pruebas |
| `jsdom` | 30.0.1 | DOM simulado para pruebas |
| `@testing-library/react` | 16.3.3 | Pruebas de componentes |
| `@testing-library/jest-dom` | 7.0.1 | Matchers de DOM |
| `@testing-library/user-event` | 14.6.6 | Simulación de interacciones |
| `eslint` | 10.9.1 | Análisis de código (linting) |
| `typescript-eslint` | 8.68.0 | Reglas de ESLint para TypeScript |
| `eslint-plugin-react-hooks` | 7.1.1 | Reglas de hooks |
| `eslint-plugin-react-refresh` | 0.5.5 | Seguridad del HMR |
| `@eslint/js` | 10.0.1 | Configuración base de ESLint |
| `globals` | 17.11.0 | Globales para ESLint |
| `prettier` | 3.9.6 | Formateo de código |
| `@types/node` | 26.4.0 | Tipos de Node.js |
| `@types/react` | 19.2.18 | Tipos de React |
| `@types/react-dom` | 19.2.5 | Tipos de React DOM |

## Funciones auxiliares del proyecto

### En `MotorReglas.ts`

| Función | Firma | Propósito |
|----------|-----------|---------|
| `horasASol` | `(sunHours: number) => NecesidadSol` | Asocia las horas a la categoría de sol |
| `cumpleSol` (privada) | `(cultivo: Cultivo, sunHours: number) => boolean` | Comprueba si el sol satisface al cultivo |

### En `registrarTools.ts`

| Función | Firma | Propósito |
|----------|-----------|---------|
| `webmcpDisponible` | `() => boolean` | Detecta el soporte de WebMCP |
| `registrarToolsWebmcp` | `() => Promise<void>` | Registra las 10 tools |
| `desregistrarToolsWebmcp` | `() => void` | Aborta el signal de registro y desregistra todo (al desmontar la app) |
| `envolverTool` (privada) | `(tool: WebmcpTool) => WebmcpTool` | Respeta la cancelación inicial y apaga el indicador del agente al asentarse |
| `siAbortado` (privada) | `(signal?: AbortSignal) => void` | Lanza `AbortError` si la ejecución fue cancelada |
| `cultivoACatalogo` (privada) | `(cultivoId: string) => object` | Enriquece el cultivo con los nombres de compañeros y antagonistas |
| `esEntero` (privada) | `(valor, min, max) => boolean` | Validación de rango de enteros |

### En `cultivos.ts`

| Función | Firma | Propósito |
|----------|-----------|---------|
| `buscarCultivo` | `(id: string) => Cultivo \| undefined` | Busca un cultivo por su ID |
| `nombreCultivoEs` | `(cultivo: Cultivo) => string` | Nombre en español para la UI (`NOMBRES_CULTIVO_ES`; los tools exponen `name` en inglés) |

### En `problemas.ts`

| Función | Firma | Propósito |
|----------|-----------|---------|
| `buscarProblema` | `(id: string) => Problema \| undefined` | Busca un problema por su ID |
| `nombreProblemaEs` | `(problema) => string` | Nombre en español para la UI (`NOMBRES_PROBLEMA_ES`) |

### En `store/jardin.ts`

| Función | Firma | Propósito |
|----------|-----------|---------|
| `generarId` (privada) | `() => string` | Genera un ID único con marca de tiempo + aleatorio |
| `estadoInicial` (privada) | `() => EstadoJardin` | Fábrica del estado inicial |
| `seleccionarLog` | `(estado: EstadoJardin) => EntradaLog[]` | Selector para la sección del log |

## Referencias

- [Arquitectura](../architecture/overview.md)
- Archivos fuente: `package.json`
