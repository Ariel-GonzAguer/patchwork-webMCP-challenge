# Sistema de componentes de PatchWork

PatchWork tiene 13 componentes de React: 9 reutilizables en `src/componentes/` y 4 páginas en `src/paginas/`. Todos son componentes funcionales, sin clases.

## Inventario completo

### Componentes reutilizables (`src/componentes/`)

| Componente | Archivo | Props | Propósito |
|-----------|------|-------|---------|
| `Marco` | `marco/index.tsx` | `{ children: ReactNode }` | Estructura general: renderiza `<Encabezado>` + `<main>` con los hijos |
| `Encabezado` | `encabezado/index.tsx` | *(ninguna)* | Cabecera con marca, navegación (4 enlaces) e indicador de WebMCP |
| `IndicadorWebmcp` | `indicador-webmcp/index.tsx` | *(ninguna)* | Insignia que indica si WebMCP está disponible en el navegador |
| `IndicadorAgente` | `indicador-agente/index.tsx` | *(ninguna)* | Muestra la tool en ejecución mediante los eventos `toolactivated`/`toolcancel` |
| `DetalleCultivo` | `detalle-cultivo/index.tsx` | `{ cultivoId: string }` | Tarjeta con detalles del cultivo: sol, espacio, agua, madurez, temporadas, compañeros, antagonistas |
| `RegistroActividad` | `registro-actividad/index.tsx` | *(ninguna)* | Panel lateral con las últimas 40 entradas del log de actividad |
| `FotoPlanta` | `foto-planta/index.tsx` | *(ninguna)* | Página de subida de foto en `/diagnostico`; la foto se envía como data URL para la herramienta `get_plant_photo` |
| `ScrollAlInicio` | `scroll-al-inicio/index.tsx` | *(ninguna)* | Efecto secundario: desplaza a (0,0) en cada cambio de ruta |

### Páginas (`src/paginas/`)

| Página | Archivo | Ruta | Propósito |
|------|------|-------|---------|
| `Jardin` | `jardin/index.tsx` | `/` | Planificador interactivo con cuadrículas de 4x6, selector de cultivos y validación en tiempo real |
| `Calendario` | `calendario/index.tsx` | `/calendario` | Lista de tareas de cuidado (regar, fertilizar, cosechar, podar, observar) con casillas de verificación |
| `Diagnostico` | `diagnostico/index.tsx` | `/diagnostico` | Selector de cultivos + chips de síntomas → resultados de diagnóstico con nivel de confianza y acciones. Incluye la página de subida de foto de la planta |
| `Aprender` | `aprender/index.tsx` | `/aprender` | Documentación de las 10 tools de WebMCP con ejemplos de prompt |

## Grafo de dependencias

```
main.tsx
 └─ App.tsx
     ├─ useWebmcp() → registrarTools.ts → store + MotorReglas
     ├─ ScrollAlInicio (useLocation)
     └─ RouterProvider
         ├─ Jardin (/)
         │   ├─ Marco → Encabezado → [Link x4, IndicadorWebmcp]
         │   ├─ DetalleCultivo ← buscarCultivo()
         │   ├─ RegistroActividad ← useJardinStore(log)
         │   └─ MotorReglas (validation)
         │
         ├─ Calendario (/calendario)
         │   ├─ Marco → Encabezado → IndicadorWebmcp
         │   └─ useJardinStore(tasks, completarTarea, gardenName)
         │
         ├─ Diagnostico (/diagnostico)
         │   ├─ Marco → Encabezado → IndicadorWebmcp
         │   └─ MotorReglas.diagnosticar()
         │
         └─ Aprender (/aprender)
             ├─ Marco → Encabezado → IndicadorWebmcp
             └─ webmcpDisponible()
```

## Consumo del store

| Componente | Secciones del store utilizadas |
|-----------|-------------------|
| `Jardin` | `beds`, `sunHours`, `gardenName`, `setSunHours`, `setGardenName`, `colocar`, `retirar` |
| `Calendario` | `tasks`, `completarTarea`, `gardenName` |
| `RegistroActividad` | `log` |
| `registrarTools.ts` | `getState()` completo, `colocar`, `retirar`, `registrarTarea`, `registrarLog` |

Los componentes restantes (`Marco`, `Encabezado`, `IndicadorWebmcp`, `IndicadorAgente`, `DetalleCultivo`, `FotoPlanta`, `ScrollAlInicio`, `Diagnostico`, `Aprender`) no consumen el store directamente.

## Referencias

- [Patrones de diseño](./patterns.md)
- [Visión general de la arquitectura](../architecture/overview.md)
- [Flujo de datos](../architecture/data-flow.md)
