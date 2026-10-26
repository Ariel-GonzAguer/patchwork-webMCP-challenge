# Sistema de diagnóstico de plantas

PatchWork incluye un sistema de diagnóstico que identifica problemas de las plantas (enfermedades, plagas, carencias) a partir de los síntomas observados. Tanto el humano (a través de la interfaz) como el agente de IA (a través de la herramienta `diagnose_issue`) pueden usarlo.

## Cómo funciona

El diagnóstico está implementado en `MotorReglas.diagnosticar()` y opera sobre la base de conocimiento de 14 problemas definida en `src/datos/problemas.ts`.

### Flujo

```
User selects crop + symptoms
  │
  ▼
MotorReglas.diagnosticar(cropId, symptoms[])
  │
  ├─ For each Problema in PROBLEMAS:
  │   ├─ Counts how many user symptoms match problema.symptoms
  │   ├─ Calculates confidence:
  │   │   base = 0.35
  │   │   ratio = matches / total_problem_symptoms
  │   │   confidence = 0.35 + 0.5 * ratio
  │   │   if cropId matches problema.cropIds → +0.2
  │   │   capped at 0.95
  │   └─ Discards if 0 matches
  │
  ├─ Sorts by confidence descending
  ├─ Takes top 3
  │
  ▼
Returns ResultadoDiagnostico[]
```

## Los 12 síntomas

| Síntoma | Descripción |
|---------|-------------|
| `yellowing` | Amarillamiento de las hojas |
| `brown_spots` | Manchas pardas |
| `black_spots` | Manchas negras |
| `wilting` | Marchitez |
| `holes` | Agujeros en las hojas |
| `chewed` | Hojas mordidas |
| `white_powder` | Polvo blanco (hongo) |
| `sticky` | Residuo pegajoso (plaga) |
| `curling` | Hojas enroscadas |
| `stunted` | Crecimiento atrofiado |
| `rot` | Pudrición |
| `mottled` | Hojas moteadas (virus) |

## Los 14 problemas

| Problema | Gravedad | Síntomas | Cultivos afectados |
|---------|----------|----------|----------------|
| Early Blight | high | brown_spots, yellowing, wilting | tomato, potato, pepper |
| Late Blight | high | black_spots, wilting, rot | tomato, potato |
| Powdery Mildew | medium | white_powder, curling | zucchini, cucumber, mint, chard |
| Blossom End Rot | medium | rot, brown_spots | tomato, pepper, zucchini |
| Aphids | medium | sticky, curling, yellowing, stunted | cualquier cultivo |
| Whitefly | medium | sticky, yellowing, wilting | tomato, cucumber, zucchini, cabbage |
| Cutworm | medium | chewed, wilting | tomato, pepper, lettuce, cabbage, bean |
| Slugs and Snails | medium | holes, chewed | lettuce, cabbage, strawberry, spinach, chard |
| Overwatering / Root Rot | high | yellowing, wilting, rot | cualquier cultivo |
| Nitrogen Deficiency | low | yellowing, stunted | corn, tomato, lettuce, cabbage |
| Tomato Hornworm | medium | chewed, holes | tomato, pepper |
| Mosaic Virus | high | mottled, curling, stunted | tomato, pepper, cucumber, bean |
| Downy Mildew | medium | yellowing, brown_spots | lettuce, spinach, cucumber, basil, cabbage |
| Leaf Miner | low | holes, mottled, stunted | chard, spinach, lettuce, tomato |

Los valores de los problemas y de los cultivos (los `name` y `id` en inglés) son los datos de la base de conocimiento; la interfaz, que está en español, muestra los nombres traducidos mediante los mapas `NOMBRES_PROBLEMA_ES` y `NOMBRES_CULTIVO_ES`. Las herramientas WebMCP siguen exponiendo `name` en inglés.

## Interfaz de la página de Diagnóstico

La página `Diagnostico` (`src/paginas/diagnostico/index.tsx`), cuya interfaz está en español, ofrece:

1. **Selector de cultivo**: menú desplegable con los 26 cultivos del catálogo
2. **Chips de síntomas**: 12 botones conmutables con `aria-pressed` para seleccionar los síntomas
3. **Resultados**: hasta 3 tarjetas con:
   - Nombre del problema (en español, mediante `NOMBRES_PROBLEMA_ES`)
   - Insignia de gravedad (valores `low`/`medium`/`high`, mostrados en español)
   - Porcentaje de confianza
   - Síntomas coincidentes
   - Lista de acciones recomendadas
4. **Panel «Pregúntale a tu agente»**: sugerencias de prompts para usar con el agente de IA a través de WebMCP
5. **Subida de foto de la planta**: el componente `FotoPlanta` permite subir una imagen que el agente puede leer con la herramienta `get_plant_photo`

## Ejemplo de diagnóstico

Síntomas seleccionados: `brown_spots`, `yellowing`, `wilting`
Cultivo: `tomato`

Resultado:
```
1. Early Blight — 95% confidence (high severity)
   Matching symptoms: brown_spots, yellowing, wilting
   Actions: Remove affected leaves, Apply copper fungicide, Improve air circulation

2. Aphids — 52% confidence (medium severity)
   Matching symptoms: yellowing, wilting (partial)
   Actions: Spray with neem oil, Introduce ladybugs, Check undersides of leaves
```

El bono de +0.2 por el cultivo hace que Early Blight (que afecta al tomate) supere a problemas genéricos como Aphids.

## Uso a través de WebMCP

El agente de IA puede ejecutar el diagnóstico directamente:

```ts
// Tool: diagnose_issue
await document.modelContext.getTools()
  .find(t => t.name === 'diagnose_issue')
  .execute({
    crop_id: 'tomato',
    symptoms: ['brown_spots', 'yellowing', 'wilting']
  });
```

El agente recibe los mismos resultados estructurados y puede presentarlos en lenguaje natural al usuario.

## Limitaciones

- La base de conocimiento tiene 14 problemas — no cubre todas las enfermedades posibles
- El algoritmo de confianza es heurístico, no estadístico
- No hay análisis de imágenes en este sistema — el diagnóstico depende de que el usuario identifique correctamente los síntomas (la herramienta `get_plant_photo` entrega la foto subida al agente con visión, pero el motor no la analiza)
- Los problemas con `cropIds: null` (Aphids, Overwatering) pueden producir falsos positivos para cultivos que no suelen verse afectados

## Referencias

- [Motor de reglas](./rules-engine.md)
- [Herramientas WebMCP](./webmcp-tools.md)
- Archivos fuente: `src/clases/MotorReglas.ts`, `src/datos/problemas.ts`, `src/paginas/diagnostico/index.tsx`
- Tests: `src/tests/motor-reglas.test.ts` (7 tests de diagnóstico), `src/tests/diagnostico-ui.test.tsx` (10 tests de UI)
