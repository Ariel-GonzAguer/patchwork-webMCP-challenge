# Flujo de datos en PatchWork

PatchWork tiene un flujo de datos unidireccional: las acciones (de la persona o del agente de IA) mutan el store de Zustand y los componentes de React se vuelven a renderizar automáticamente. No hay backend: todo se persiste en localStorage.

## Diagrama general

```
┌──────────────┐     ┌──────────────┐
│    Human     │     │   AI Agent   │
│  (UI click)  │     │ (WebMCP API) │
└──────┬───────┘     └──────┬───────┘
       │                    │
       ▼                    ▼
  Components          registrarTools.ts
  React               (10 tools)
       │                    │
       ▼                    ▼
  ┌─────────────────────────────┐
  │     MotorReglas             │
  │  (pure TS validation)       │
  │  validarColocacion()        │
  │  diagnosticar()             │
  │  sugerirPlan()              │
  │  filtrarCultivos()          │
  └──────────────┬──────────────┘
                 │
                 ▼
  ┌─────────────────────────────┐
  │   Zustand Store             │
  │   (jardin.ts)               │
  │                             │
  │  beds[]  tasks[]  log[]     │
  │  gardenName  sunHours       │
  └──────────────┬──────────────┘
                 │
                 ▼
  ┌─────────────────────────────┐
  │   localStorage              │
  │   patchwork-jardin-v1       │
  └─────────────────────────────┘
```

## Flujo 1: Plantar un cultivo (persona)

```
Click on empty cell (paginas/jardin/index.tsx)
  │
  ▼
manejarClicCelda(bed, x, y)
  │
  ├─ If cell occupied → store.retirar(bed, x, y, 'human', null, [], summary)
  │
  └─ If cell empty:
      │
      ▼
  MotorReglas.validarColocacion(existing, new, sunHours, 4, 6)
      │
      ├─ Returns Warning[] (may include antagonist, spacing, sun)
      │
      ▼
  store.colocar(bed, placement, 'human', null, warnings, summary)
      │
      ▼
  State updated → React re-renders grid
      │
      ▼
  EntradaLog added to log (actor: 'human')
```

## Flujo 2: Plantar un cultivo (agente de IA mediante WebMCP)

```
Agent executes design_bed({ bed: 1, mode: 'add', placements: [...] })
  │
  ▼
registrarTools.ts → design_bed handler
  │
  ├─ Validates: bed ∈ [1,2], mode ∈ ['add','remove'], placements ≤ 24
  │
  ├─ For each placement:
  │   ├─ Validates crop_id exists in CULTIVOS
  │   ├─ Validates integer coordinates within bounds
  │   └─ MotorReglas.validarColocacion()
  │       ├─ If bounds/unknown_crop → ERROR (rejects placement)
  │       └─ If spacing/antagonist/sun → WARNING (applies but reports)
  │
  ▼
  store.colocar(bed, placement, 'agent', 'design_bed', warnings, summary)
  │
  ▼
  Returns { applied, warnings, errors, bedState }
  │
  ▼
  UI updates automatically (same store)
  EntradaLog added (actor: 'agent', tool: 'design_bed')
```

## Flujo 3: Diagnosticar un problema

```
User selects crop + toggles symptoms (paginas/diagnostico/index.tsx)
  │
  ▼
  MotorReglas.diagnosticar(cropId, activeSymptoms)
  │
  ├─ For each Problema in PROBLEMAS:
  │   ├─ Counts matching symptoms
  │   ├─ confidence = 0.35 + 0.5 * (matched/total)
  │   └─ If cropId matches problema.cropIds → +0.2 bonus
  │
  ├─ Sorts by confidence descending
  ├─ Takes top 3 results
  │
  ▼
  Returns ResultadoDiagnostico[] with:
    - name, severity, confidence (%), matchedSymptoms, actions
  │
  ▼
  UI renders result cards with severity badges
```

## Flujo 4: Sugerir un plan de siembra

```
Agent executes suggest_plan({ season, sun_hours, bed_count, preferences })
  │
  ▼
  MotorReglas.sugerirPlan(options)
  │
  ├─ For each crop in CULTIVOS:
  │   ├─ score = 0
  │   ├─ If season matches crop's seasons → +3
  │   ├─ If sun_hours satisfies crop's need → +2
  │   ├─ If in preferences → +3
  │   ├─ If any already-planted crop is a companion → +1
  │   └─ Generates rationale[] with reasons
  │
  ├─ Sorts by score descending
  ├─ Takes top (bedCount * 4) suggestions
  │
  ▼
  Returns SugerenciaPlan[] with cropId, name, emoji, rationale
```

## Flujo 5: Persistencia

```
Any store mutation
  │
  ▼
  Zustand persist middleware
  │
  ├─ Serializes full state to JSON
  ├─ Saves to localStorage['patchwork-jardin-v1']
  │
  ▼
  On page reload:
  │
  ├─ Zustand reads localStorage
  ├─ Deserializes and restores state
  └─ UI renders with previous state
```

## Flujo 6: log de actividad (registro de auditoría)

```
Any mutation (colocar, retirar, registrarTarea, registrarLog)
  │
  ▼
  EntradaLog added to log[] array
  │
  ├─ id: generated with timestamp + random
  ├─ actor: 'agent' | 'human'
  ├─ tool: WebMCP tool name (or null if human)
  ├─ message: action description
  ├─ timestamp: Date.now()
  └─ warningCount: number of associated warnings
  │
  ▼
  RegistroActividad component shows latest 40 entries
  in reverse chronological order
```

## Datos estáticos

Los catálogos de cultivos y de problemas son datos inmutables definidos en `src/datos/`:

| Archivo | Contenido | Registros |
|---------|-----------|-----------|
| `cultivos.ts` | Catálogo de cultivos con compañeros, antagonistas, espaciamiento y temporadas | 26 cultivos |
| `problemas.ts` | Base de conocimiento de enfermedades y plagas con síntomas y acciones | 14 problemas |

Ambos exportan arreglos `readonly` (con `as const`) y funciones de búsqueda por id (`buscarCultivo`, `buscarProblema`).

## Referencias

- [Descripción general de la arquitectura](./overview.md)
- [Motor de reglas](../features/rules-engine.md)
- [Herramientas WebMCP](../features/webmcp-tools.md)
- [Store y backend](../backend/overview.md)
- Archivos fuente: `src/store/jardin.ts`, `src/clases/MotorReglas.ts`, `src/webmcp/registrarTools.ts`
