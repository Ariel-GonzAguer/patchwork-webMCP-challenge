# Documentación del proyecto

## Documentación existente

### README.md

El README principal del proyecto (`README.md`) contiene:
- Descripción y propósito del proyecto (WebMCP Challenge)
- Instrucciones de uso para ChatGPT de escritorio y Chrome 149+
- Descripción de las 4 páginas (Huerto, Calendario, Diagnóstico, Aprender)
- Tabla de las 10 tools de WebMCP
- Justificación de WebMCP para la jardinería
- Stack tecnológico
- Instrucciones de instalación y pruebas
- Estructura de directorios
- Licencia MIT

### LICENSE

Licencia MIT. El proyecto es de código abierto.

## Convenciones del proyecto

### Nombres en español

El proyecto usa nombres en español para:
- Directorios: `componentes/`, `paginas/`, `clases/`, `datos/`, `estilos/`, `tipos/`
- Archivos CSS: `jardin.css`, `diagnostico.css`
- Clases CSS: `.celda`, `.camas`, `.aviso`, `.chip`, `.tarea`
- Variables/funciones: `manejarClicCelda`, `buscarCultivo`, `cultivoSeleccionado`
- Tipos: `EstadoJardin`, `Colocacion`, `Cultivo`, `MotorReglas`

Nombres en inglés:
- Componentes de React: `DetalleCultivo`, `RegistroActividad`, `Marco`
- UI visible para el usuario: texto, etiquetas, navegación (la interfaz está en español)

### TypeScript estricto

El proyecto usa la configuración más estricta de TypeScript:
- `strict: true`
- `noUncheckedIndexedAccess: true` — el acceso por índice a un array devuelve `T | undefined`
- `exactOptionalPropertyTypes: true` — las propiedades opcionales no pueden ser `undefined` salvo que se declare explícitamente
- `noImplicitAny: true`
- `noUnusedLocals: true`
- `noUnusedParameters: true`

### Pruebas

- 135 tests en 9 archivos
- Pruebas del motor de reglas: 28 (bloque más grande)
- Pruebas de WebMCP: 22 (segundo más grande)
- Pruebas de UI: 43 (huerto, diagnóstico, foto de la planta e indicador del agente)
- Pruebas de datos: 9
- Pruebas del store: 9
- Smoke test: 1

## Herramientas de desarrollo

| Herramienta | Comando | Propósito |
|------|---------|---------|
| Servidor de desarrollo | `pnpm run dev` | Desarrollo local con HMR |
| Build | `pnpm run build` | Comprobación de tipos + producción |
| Pruebas | `pnpm test` | Suite de 135 tests |
| Lint | `pnpm run lint` | ESLint con comprobación de tipos |
| Formato | `pnpm run format:check` | Verificar el formateo de Prettier |
| Despliegue | `pnpm run deploy:netlify` | Pipeline completo + despliegue |

## Referencias

- [Inicio rápido](../quickstart.md)
- [Arquitectura](../architecture/overview.md)
- [Flujo de desarrollo](../development/workflow.md)
