# Motor de reglas (MotorReglas)

El motor de reglas es una clase TypeScript pura que implementa toda la lógica de negocio de PatchWork: filtrado de cultivos, validación de colocaciones, sugerencia de planes y diagnóstico de problemas. No tiene dependencias de React ni del store — es una pieza de lógica pura que puede probarse de forma aislada. Los mensajes que genera (avisos, errores y justificaciones) están en español, al igual que la interfaz.

## Ubicación y arquitectura

**Archivo**: `src/clases/MotorReglas.ts`

**Dependencias**:
- `CULTIVOS` y `buscarCultivo` de `src/datos/cultivos.ts`
- `PROBLEMAS` de `src/datos/problemas.ts`
- Tipos de `src/tipos/dominio.ts`

**Constante interna**: `CM_POR_CELDA = 30` — cada celda de la cuadrícula representa 30 cm de espacio real.

## Función auxiliar exportada

### `horasASol(sunHours: number): NecesidadSol`

Asigna las horas de sol a una categoría de necesidad:

| Horas | Resultado |
|-------|--------|
| >= 6 | `'full'` |
| >= 4 | `'partial'` |
| < 4 | `'shade'` |

## Métodos de la clase

### `filtrarCultivos(criterios?: CriteriosFiltro): Cultivo[]`

Filtra el catálogo de 26 cultivos según criterios opcionales.

| Criterio | Tipo | Comportamiento |
|-----------|------|----------|
| `query` | `string` | Búsqueda de subcadena en el nombre (sin distinguir mayúsculas de minúsculas) |
| `sun_hours` | `number` | Filtra los cultivos cuya necesidad de sol se satisface con las horas dadas |
| `season` | `Estacion` | Filtra los cultivos que crecen en esa temporada |
| `min_space_cm` | `number` | Filtra los cultivos cuya distancia de siembra es <= al espacio mínimo |

Todos los filtros son acumulativos (AND). Sin criterios, devuelve los 26 cultivos.

### `validarColocacion(existingPlacements, newPlacement, sunHours, gridWidth, gridHeight): Warning[]`

Valida una nueva colocación según 6 reglas. Devuelve una lista de avisos.

**Parámetros**:

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `existingPlacements` | `Colocacion[]` | Cultivos ya plantados en la cama |
| `newPlacement` | `Colocacion` | Colocación a validar |
| `sunHours` | `number` | Horas de sol del huerto |
| `gridWidth` | `number` | Columnas de la cuadrícula (predeterminado: 4) |
| `gridHeight` | `number` | Filas de la cuadrícula (predeterminado: 6) |

**Reglas de validación**:

| # | Tipo de aviso | Gravedad | ¿Fatal? | Regla |
|---|-------------|----------|--------|------|
| 1 | `unknown_crop` | warning | Sí | crop_id debe existir en CULTIVOS |
| 2 | `bounds` | warning | Sí | x debe estar en [0, gridWidth), y en [0, gridHeight) |
| 3 | `duplicate` | warning | No | La celda no debe estar ocupada |
| 4 | `sun` | warning | No | La necesidad de sol del cultivo debe quedar satisfecha |
| 5 | `spacing` | warning | No | Distancia de Chebyshev a los vecinos >= espaciado promedio / 2 / 30cm |
| 6 | `antagonist` | warning | No | Ningún vecino debe ser antagonista del cultivo (ni viceversa) |

**Distancia de Chebyshev**: `max(|x1-x2|, |y1-y2|)`. Mide la distancia en celdas teniendo en cuenta las diagonales.

Se retorna de inmediato ante `unknown_crop` o `bounds` (errores fatales). Los demás avisos son acumulativos.

### `sugerirPlan(options: OpcionesPlan): SugerenciaPlan[]`

Genera sugerencias de siembra basadas en una puntuación.

**Parámetros**:

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `season` | `Estacion` | Temporada objetivo |
| `sunHours` | `number` | Horas de sol disponibles |
| `bedCount` | `number` | Número de camas |
| `preferences` | `string[]` | Cultivos preferidos (opcional) |

**Algoritmo de puntuación**:

| Condición | Puntos |
|-----------|--------|
| La temporada coincide con `seasons` del cultivo | +3 |
| Las horas de sol satisfacen la necesidad | +2 |
| El cultivo está en `preferences` | +3 |
| Algún cultivo ya plantado es un compañero | +1 |

**Devuelve**: Los `bedCount * 4` mejores cultivos ordenados por puntuación descendente, cada uno con `rationale[]` que explica los motivos de la puntuación.

### `diagnosticar(cropId: string | null, symptoms: TipoSintoma[]): ResultadoDiagnostico[]`

Diagnostica problemas de las plantas según los síntomas observados.

**Parámetros**:

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `cropId` | `string \| null` | Cultivo afectado (opcional, aumenta la confianza) |
| `symptoms` | `TipoSintoma[]` | Síntomas observados |

**Algoritmo de confianza**:

```
base = 0.35
matched_ratio = matching_symptoms / total_problem_symptoms
confidence = base + 0.5 * matched_ratio
if cropId is in problema.cropIds → confidence += 0.2
confidence = min(confidence, 0.95)
```

**Devuelve**: Los 3 problemas con mayor confianza, ordenados de forma descendente, cada uno con:
- `issueId`, `name`, `severity`
- `confidence` (0-1, se muestra como %)
- `matchedSymptoms` (síntomas que coincidieron)
- `actions[]` (acciones recomendadas)

### `estacionActual(mes?: number): Estacion`

Asigna un mes (1-12) a la temporada meteorológica (hemisferio norte).

| Meses | Temporada |
|--------|--------|
| 3, 4, 5 | `spring` |
| 6, 7, 8 | `summer` |
| 9, 10, 11 | `fall` |
| 12, 1, 2 | `winter` |

Predeterminado: el mes actual (`new Date().getMonth() + 1`).

## Dónde se usa

| Consumidor | Métodos usados |
|----------|-------------|
| Página `Jardin` | `validarColocacion()` para validar los clics del usuario |
| Página `Diagnostico` | `diagnosticar()` para el análisis de síntomas |
| `registrarTools.ts` | `filtrarCultivos()`, `validarColocacion()`, `sugerirPlan()`, `diagnosticar()` |
| Tests `motor-reglas.test.ts` | 33 tests que cubren todos los métodos |

## Datos de dominio

### Catálogo de cultivos (26 entradas)

Cada cultivo tiene: `id`, `name`, `emoji`, `sunNeed`, `spacingCm`, `seasons[]`, `companions[]`, `antagonists[]`, `daysToMaturity`, `waterNeeds`.

Ejemplo:
```ts
{
  id: 'tomato',
  name: 'Tomato',
  emoji: '🍅',
  sunNeed: 'full',
  spacingCm: 60,
  seasons: ['spring', 'summer'],
  companions: ['basil', 'carrot', 'marigold', 'nasturtium', 'onion'],
  antagonists: ['potato', 'corn', 'fennel'],
  daysToMaturity: 80,
  waterNeeds: 'medium'
}
```

El campo `name` se almacena y se expone en inglés (también en las herramientas WebMCP); la interfaz, que está en español, muestra los nombres de los cultivos traducidos mediante el mapa `NOMBRES_CULTIVO_ES`.

### Base de conocimiento de problemas (14 entradas)

Cada problema tiene: `id`, `name`, `symptoms[]`, `cropIds[]` (null = cualquier cultivo), `severity`, `actions[]`.

Ejemplo:
```ts
{
  id: 'early_blight',
  name: 'Early Blight',
  symptoms: ['brown_spots', 'yellowing', 'wilting'],
  cropIds: ['tomato', 'potato', 'pepper'],
  severity: 'high',
  actions: ['Remove affected leaves', 'Apply copper fungicide', 'Improve air circulation']
}
```

Igual que en el catálogo, `name` sigue exponiéndose en inglés; la interfaz muestra los nombres de los problemas en español mediante el mapa `NOMBRES_PROBLEMA_ES`.

## Referencias

- [Herramientas WebMCP](./webmcp-tools.md)
- [Sistema de diagnóstico](./diagnosis.md)
- [Catálogo de datos](../backend/overview.md)
- Archivo fuente: `src/clases/MotorReglas.ts`
- Tests: `src/tests/motor-reglas.test.ts` (33 tests; la suite completa tiene 135 tests)
