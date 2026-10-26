# Pruebas en PatchWork

PatchWork tiene 135 tests organizados en 9 archivos que cubren el motor de reglas, el store, la UI y los tools WebMCP.

## Stack de pruebas

| Tool | Versión | Propósito |
|------|---------|---------|
| Vitest | 4.1.11 | Ejecutor de tests |
| @testing-library/react | 16.3.3 | Pruebas de componentes de React |
| @testing-library/jest-dom | 7.0.1 | Matchers de DOM (toBeInTheDocument, etc.) |
| @testing-library/user-event | 14.6.6 | Simulación de interacciones del usuario |
| jsdom | 30.0.1 | DOM simulado para las pruebas |

## Configuración

**Archivo**: `vitest.config.ts`

```ts
export default defineConfig({
  plugins: [react()],
  define: {
    'process.env.NODE_ENV': '"development"', // forces React 19 development builds
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    server: {
      deps: {
        inline: ['react', 'react-dom', 'react-dom/test-utils'],
      },
    },
  },
});
```

**Configuración** (`src/tests/setup.ts`):
- Importa `@testing-library/jest-dom/vitest` para los matchers extendidos
- Registra `cleanup()` en `afterEach` para limpiar el DOM entre tests

## Inventario de tests

| Archivo | Tests | Categoría | Cobertura |
|------|-------|----------|----------|
| `smoke.test.ts` | 1 | Infraestructura | Verifica que el entorno de pruebas funciona |
| `datos.test.ts` | 9 | Integridad de datos | Catálogo de cultivos (27) y base de conocimiento de problemas (14): IDs únicos, referencias válidas, datos hortícolas plausibles |
| `motor-reglas.test.ts` | 33 | Lógica de negocio | MotorReglas: filtrar, validar, sugerir, diagnosticar, mapeo de temporadas |
| `jardin-store.test.ts` | 19 | Estado | Store de Zustand: colocar, retirar, tareas, configuración, log, foto en memoria, historial y deshacer, migraciones, reinicio |
| `jardin-ui.test.tsx` | 7 | UI | Página del Huerto: cuadrículas, aria-labels, plantar/retirar, avisos, detalle, log |
| `diagnostico-ui.test.tsx` | 10 | UI | Página de Diagnóstico: selector, chips, resultados, panel del agente y subida de foto |
| `webmcp-tools.test.ts` | 42 | Integración | 10 tools WebMCP: registro, schemas con required, ejecución de cada tool, errores estructurados y cancelación con AbortSignal |
| `webmcp-eventos.test.tsx` | 10 | Integración | Eventos del spec (`toolactivated`/`toolcancel`), desregistro al desmontar, indicador de agente |
| `aprender-ui.test.tsx` | 4 | UI | Página Aprender: fallback sin WebMCP, derivación de `getTools()`, refresh en `toolchange` |
| **TOTAL** | **135** | | |

## Detalle por archivo

### `smoke.test.ts` (1 test)

Test básico que verifica `expect(true).toBe(true)`. Sirve como comprobación de sanidad del entorno.

### `datos.test.ts` (9 tests)

**Catálogo de cultivos** (5 tests):
- Existen al menos 24 cultivos
- Todos los IDs son únicos
- Todos los compañeros y antagonistas referencian cultivos existentes
- `buscarCultivo` funciona correctamente
- Datos hortícolas plausibles (espaciado, madurez, temporadas)

**Base de conocimiento de problemas** (4 tests):
- Existen al menos 14 problemas
- Todos los IDs son únicos
- Todas las referencias a cultivos son válidas
- Cada problema tiene al menos 2 síntomas y 2 acciones

### `motor-reglas.test.ts` (33 tests)

| Bloque | Cobertura |
|-------|----------|
| `horasASol` | Mapeo completo/parcial/sombra |
| `filtrarCultivos` | Búsqueda por consulta, temporada, sol, espacio, combinada |
| `validarColocacion` | Válido, cultivo desconocido, fuera de límites, ocupado, sol, espaciado, antagonistas vs. compañeros |
| `sugerirPlan` | Temporada, sol, preferencias, límite de cama, justificación, ordenación |
| `diagnosticar` | Síntomas vacíos, tizón, bonificación por cultivo, máximo 3, acciones presentes, inválidos, múltiples candidatos |
| `estacionActual` | Mapeo de mes a temporada |

### `jardin-store.test.ts` (19 tests)

- Migración de versiones de estado (v0 → actual)
- Estado inicial: 2 camas vacías
- `colocar`/`retirar` con registro en el log (actor y avisos)
- `registrarTarea` / `completarTarea` y `reiniciarJardin`
- `setSunHours` / `setGardenName`, orden cronológico del log
- La foto se guarda en memoria pero **nunca** en localStorage (fuera del `partialize`)
- Historial de diseño: registro LIFO de colocaciones y retiradas, `deshacerUltimo` (revertir colocación y retirada), historial vacío y límite de 10 entradas

### `jardin-ui.test.tsx` (7 tests)

- Renderiza 2 camas con 48 celdas (2 x 4 x 6)
- Las celdas vacías tienen etiquetas accesibles (`aria-label`)
- Al hacer clic se planta el cultivo y se muestra el emoji
- El aviso de antagonista aparece como `role="alert"`
- Al hacer clic en una celda ocupada se retira el cultivo
- El detalle del cultivo muestra la información en español
- El log de actividad muestra las entradas del agente

### `diagnostico-ui.test.tsx` (10 tests)

- Selector de cultivo con al menos 24 opciones
- Mensaje inicial de "selecciona los síntomas"
- Los chips tienen `aria-pressed`
- Diagnóstico de mildiu temprano a partir de los síntomas
- Alternancia de chips (activar/desactivar)
- Severidad y porcentaje mostrados
- Panel "Pregúntale a tu agente" con prompts
- Subida de foto: preview y botón de quitar
- Rechaza archivos que no son imagen (`role="alert"`)
- Rechaza imágenes de más de 2 MB

### `webmcp-tools.test.ts` (42 tests)

| Bloque | Cobertura |
|-------|----------|
| `registrarToolsWebmcp` | 10 tools registrados, `required` por tool, degradación elegante, annotations (`readOnlyHint`, `consequentialHint`, `untrustedContentHint`, `debugging`) |
| `list_crops` | Filtro temporada+sol, consulta, catálogo completo |
| `get_garden_state` | Refleja las colocaciones actuales |
| `design_bed` | Colocaciones válidas, antagonistas, cultivo desconocido, rango de cama, log del agente, modo retirar |
| `suggest_plan` | Solo temporada, justificación, temporada por defecto, preferencias |
| `log_task` | Tarea pendiente, tipo inválido, cultivo desconocido |
| `diagnose_issue` | Mildiu temprano, síntomas vacíos, filtrado de inválidos |
| `cancelación con AbortSignal` | Pre-abortada (rechaza sin mutar), abort a mitad del bucle de `design_bed` (aplica solo las previas), ejecución normal completa |
| `get_plant_photo` | Sin foto (`available:false`), con foto y metadatos, annotations |
| `complete_task` | Completa y registra en el log, `task_id` desconocido, segunda vez `completed:false` |
| `update_garden_settings` | Nombre + sol a la vez, `sun_hours` fuera de rango, `name` no string, exige al menos un campo |
| `undo_last_change` | Deshace la última colocación con entrada en el log, sin historial `available:false` |

### `webmcp-eventos.test.tsx` (10 tests)

- Estado transitorio del agente (`setAgenteActivo`, `reiniciarJardin`)
- `toolactivated` activa el indicador; `toolcancel` lo limpia y registra la cancelación
- Desmontar desengancha listeners y **desregistra los tools** abortando el signal de registro (remontaje tipo StrictMode vuelve a registrar)
- El wrapper de `execute` apaga el indicador al asentarse sin tocar tools ajenos
- Componente `IndicadorAgente`: oculto sin actividad, `role="status"` con `aria-live`

### `aprender-ui.test.tsx` (4 tests)

- Sin WebMCP muestra el fallback estático (10 tools en español)
- Con WebMCP deriva la lista de `getTools()` con las descripciones reales
- `toolchange` refresca la lista
- `getTools` vacío mantiene el fallback (registro aún en curso)

## Patrón de pruebas de WebMCP

Las pruebas de WebMCP usan un helper que instala un `document.modelContext` falso:

```ts
function instalarModelContextFake() {
  const tools: Map<string, WebmcpTool> = new Map();
  document.modelContext = {
    registerTool: async (tool) => { tools.set(tool.name, tool); },
    getTools: async () => [...tools.values()],
  };
  return tools;
}
```

Esto permite ejecutar los tools tal como lo haría un navegador compatible con WebMCP.

## Comandos

| Comando | Descripción |
|---------|-------------|
| `pnpm test` | Ejecuta todos los tests una vez |
| `pnpm test -- --watch` | Ejecuta los tests en modo watch |
| `pnpm test -- --reporter verbose` | Ejecuta con salida detallada |

## Referencias

- [Linting](./linting.md)
- [Flujo de desarrollo](./workflow.md)
- Archivos fuente: `src/tests/`, `vitest.config.ts`
