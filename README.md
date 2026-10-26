# PatchWork 🌱

Un huerto urbano compartido donde tú y tu agente de IA planifican, plantan y cuidan juntos — con [WebMCP](https://webmachinelearning.github.io/webmcp/).

Creado para el [OpenAI WebMCP Challenge](https://webmcp.devpost.com) (25 ago – 3 sep 2026).

Pruébalo en [https://patchwork-webmcp-challenge.netlify.app/](https://patchwork-webmcp-challenge.netlify.app/).

Video demo: [→ Aquí](https://www.youtube.com/watch?v=nlM9p7lj1Io)

## Cómo usarlo

Hay dos formas de usar PatchWork:

1. **App de escritorio de ChatGPT** (GPT-5.6 Sol/Terra): abre la URL publicada en el navegador integrado. Los tools se registran solos. Prueba: *"Planta tomate, albahaca y zanahoria en la cama 1, bien espaciados."*
2. **Chrome 149+**: activa `chrome://flags/#enable-webmcp-testing`, instala la [extensión oficial de WebMCP](https://chromewebstore.google.com/detail/webmcp-model-context-tool/gbpdfapgefenggkahomfgkhfehlcenpd), ve a la URL de PatchWork, abre la extensión, pon una API key compatible y empieza a interactuar con el modelo.

## Qué hace

PatchWork es una app de jardinería agente-nativa. Tú y un agente de IA (navegador integrado de ChatGPT, o Chrome con el flag de WebMCP) trabajáis sobre el **mismo lienzo y calendario en vivo**. Tiene cuatro secciones/páginas:

- **Huerto** — dos camas de 4×6. Haz clic para plantar, otra vez para retirar. El motor de reglas valida compañerismo, espaciado, necesidades de sol y temporadas, y muestra avisos mientras plantas.
- **Calendario** — tareas de cuidado (regar, cosechar, podar…) generadas de lo que plantas, con casillas.
- **Diagnóstico** — elige un cultivo y sus síntomas; el motor los compara con una base de 14 problemas y devuelve candidatos con puntuación de confianza y acciones. Además puedes **subir una foto de la planta**: el agente con visión la inspecciona con la tool `get_plant_photo` y reporta su salud general.
- **Aprender** — lo que ve el agente: los tools de WebMCP leídos en vivo con `getTools()` (con fallback estático si no hay agente), sus schemas y ejemplos de prompts.

## Los 10 tools de WebMCP

| Tool | Tipo | Propósito |
|---|---|---|
| `list_crops` | lectura | Busca en el catálogo de cultivos (palabra clave, sol, estación, espaciado) |
| `get_garden_state` | lectura | Camas actuales, colocaciones, tareas pendientes |
| `design_bed` | escritura | Añade/retira cultivos con validación; devuelve avisos estructurados |
| `suggest_plan` | lectura | Plan estacional con razones por cultivo |
| `log_task` | escritura | Añade tareas de cuidado al calendario compartido |
| `diagnose_issue` | lectura | Síntomas + cultivo → problemas probables con acciones |
| `get_plant_photo` | lectura | Entrega al agente la foto subida (data URL) para que evalúe la salud de la planta |
| `complete_task` | escritura | Marca tareas del calendario como completadas (idempotente) |
| `update_garden_settings` | escritura | Cambia el nombre del huerto y/o las horas de sol diarias |
| `undo_last_change` | escritura | Deshace el último cambio de diseño (historial LIFO de 10 pasos) |

Cada acción del agente muta el mismo store de Zustand del que se renderiza la UI — así que lo ves pasar — y queda registrada en el **log de actividad** visible con actor, tool y número de avisos. La UI también reacciona en vivo a los **eventos del spec** (`toolactivated`/`toolcancel`) con un indicador de "agente trabajando", y las ejecuciones son **cancelables** vía `AbortSignal` (un abort a mitad de `design_bed` no aplica las colocaciones posteriores).

## ¿Por qué WebMCP?

Las reglas de jardinería (compañeros, espaciado, sol, temporadas) son deterministas — perfectas para tools estructurados. Un agente clicando una cuadrícula visual "hecha para humanos" es lento y propenso a errores. Con WebMCP el agente llama a `design_bed` y recibe conflictos reales con los que negociar: *"las papas y los tomates son malas compañeras"* — y entonces ajusta. Planificar se vuelve una conversación, no un juego de adivinanzas.

## Stack

- Vite + React 19 + TypeScript (estricto, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)
- Zustand (persistido en localStorage) — sin backend, sin llamadas a LLM, motor de reglas determinista
- [michi-router](https://www.npmjs.com/package/@arielgonzaguer/michi-router) para el routing
- Vitest + Testing Library — 135 tests incluyendo la ejecución directa de cada tool de WebMCP

## Ejecutar

```bash
cd patchwork
pnpm install
pnpm dev
```

## Tests

```bash
pnpm test        # 135 tests: motor, store, UI (a11y), tools de WebMCP
pnpm build       # typecheck + build de producción
```

## Estructura

```
src/
  clases/        MotorReglas (motor de reglas, TS puro)
  componentes/   encabezado, marco, detalle-cultivo, registro-actividad, foto-planta…
  datos/         cultivos.ts (27 cultivos), problemas.ts (14 problemas)
  estilos/       global.css (temas claro/oscuro)
  hooks/         useWebmcp
  paginas/       jardin, calendario, diagnostico, aprender
  store/         jardin.ts (Zustand + persist)
  tests/         motor, store, UI, tools de WebMCP
  tipos/         dominio.ts, jardin.ts, webmcp.d.ts
  webmcp/        registrarTools.ts (los 10 tools)
```

## Licencia

MIT — ver [LICENSE](./LICENSE).
