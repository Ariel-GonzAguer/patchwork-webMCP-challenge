# Validación de entradas

PatchWork valida todas las entradas en dos capas: el motor de reglas (para la UI) y los tools WebMCP (para el agente de IA). Ambas capas usan el mismo motor subyacente.

## Capa 1: Motor de reglas (`MotorReglas.validarColocacion`)

Cuando el usuario hace clic en una celda de la cuadrícula, el componente `Jardin` ejecuta la validación antes de mutar el store.

### Reglas validadas

| Regla | Tipo de aviso | Fatal | Validación |
|------|-------------|-------|------------|
| Cultivo desconocido | `unknown_crop` | Sí | `buscarCultivo(crop_id)` debe devolver un cultivo |
| Fuera de límites | `bounds` | Sí | `x` en [0, ANCHO_GRID), `y` en [0, ALTO_GRID) |
| Celda duplicada | `duplicate` | No | Ninguna colocación existente tiene las mismas coordenadas |
| Sol insuficiente | `sun` | No | `horasASol(sunHours)` satisface `cultivo.sunNeed` |
| Espaciado insuficiente | `spacing` | No | Distancia de Chebyshev a los vecinos >= `spacingCm / 2 / 30` |
| Antagonista cercano | `antagonist` | No | Ningún vecino está en `cultivo.antagonists` ni viceversa |

### Comportamiento en errores fatales

Si la validación devuelve un aviso de tipo `bounds` o `unknown_crop`, el componente rechaza la colocación y no muta el store. Los demás avisos son acumulativos: la colocación se aplica, pero los avisos se muestran al usuario y se registran en el log.

```tsx
// src/paginas/jardin/index.tsx
const warnings = motor.validarColocacion(beds[cama] ?? [], nueva, sunHours, ANCHO_GRID, ALTO_GRID);
const errores = warnings.filter((w) => w.type === 'bounds' || w.type === 'unknown_crop');
if (errores.length > 0) return; // reject
colocar(cama, nueva, 'human', null, warnings, summary); // apply with warnings
```

## Capa 2: Tools WebMCP (`registrarTools.ts`)

Los tools WebMCP reciben entradas del agente de IA y deben validarlas de forma robusta antes de mutar el store. La ejecución admite cancelación mediante `AbortSignal`.

### `design_bed`

| Entrada | Validación | Error |
|-------|-----------|-------|
| `bed` | Debe ser un entero en [1, NUMERO_CAMAS] | `"bed must be between 1 and {NUMERO_CAMAS}"` |
| `mode` | Debe ser `'add'` o `'remove'` | `"mode must be 'add' or 'remove'"` |
| `placements` | Array no vacío, máximo 24 elementos | `"placements must be a non-empty array (max 24)"` |
| `crop_id` (cada placement) | Debe existir en CULTIVOS | `"Unknown crop: {id}"` |
| `x`, `y` (cada placement) | Enteros dentro de los límites de la cuadrícula | `"Invalid coordinates"` |
| Celda ocupada (add) | No debe haber una colocación existente | `"Cell already occupied"` |
| Celda vacía (remove) | Debe haber una colocación existente | `"No crop at ({x},{y})"` |

Validaciones adicionales con `MotorReglas.validarColocacion()` en modo add:
- `bounds` y `unknown_crop` → error (rechaza la colocación)
- `spacing`, `antagonist`, `sun` → aviso (aplica, pero reporta)

### `log_task`

| Entrada | Validación | Error |
|-------|-----------|-------|
| `type` | Debe estar en `TIPOS_TAREA` (`water`, `fertilize`, `harvest`, `prune`, `observe`) | `"Invalid task type"` |
| `crop_id` | Si se proporciona, debe existir en CULTIVOS | `"Unknown crop"` |
| `note` | Se trunca a 200 caracteres | *(silencioso, sin error)* |
| `due_day` | Entero >= 0 | `"due_day must be a non-negative integer"` |

### `diagnose_issue`

| Entrada | Validación | Error |
|-------|-----------|-------|
| `symptoms` | Filtra los valores que no están en `SINTOMAS` | Los síntomas inválidos se descartan en silencio |
| `symptoms` (tras el filtrado) | Debe quedar al menos 1 síntoma válido | `"At least one valid symptom required"` |

### `list_crops`

| Entrada | Validación | Error |
|-------|-----------|-------|
| `sun_hours` | Si se proporciona, debe ser un entero en [0, 24] | *(silencioso, se ignora si es inválido)* |
| `min_space_cm` | Si se proporciona, debe ser un entero > 0 | *(silencioso, se ignora si es inválido)* |

### `suggest_plan`

| Entrada | Validación | Error |
|-------|-----------|-------|
| `season` | Si se proporciona, debe estar en `ESTACIONES` | Usa `estacionActual()` por defecto si es inválido |
| `sun_hours` | Si se proporciona, entero en [0, 24] | Usa `store.sunHours` por defecto si es inválido |
| `bed_count` | Si se proporciona, entero > 0 | Usa 2 por defecto si es inválido |

### `get_plant_photo`

No muta el store. Está anotado como `readOnlyHint` + `untrustedContentHint` porque devuelve una imagen arbitraria del usuario, por lo que el cliente debe tratar el resultado como dato no confiable.

## Función auxiliar de validación

`registrarTools.ts` usa una función privada para validar enteros dentro de rangos:

```ts
function esEntero(valor: unknown, min: number, max: number): valor is number {
  return typeof valor === 'number'
    && Number.isInteger(valor)
    && valor >= min
    && valor <= max;
}
```

## Truncado de cadenas

El tool `log_task` trunca la nota a 200 caracteres para evitar un uso excesivo de localStorage:

```ts
const nota = typeof input.note === 'string' ? input.note.slice(0, 200) : null;
```

## Referencias

- [Motor de reglas](../features/rules-engine.md)
- [Tools WebMCP](../features/webmcp-tools.md)
- [Implementación de seguridad](./implementation.md)
- Archivos fuente: `src/clases/MotorReglas.ts`, `src/webmcp/registrarTools.ts`
