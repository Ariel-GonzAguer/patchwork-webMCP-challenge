import { useEffect, useState } from 'react';
import Marco from '../../componentes/marco';
import { webmcpDisponible } from '../../webmcp/registrarTools';
import './aprender.css';

interface ToolDoc {
  nombre: string;
  tipo: 'read' | 'write';
  queHace: string;
}

/** Fallback estático para navegadores sin WebMCP (quien entre sin agente). */
const TOOLS: readonly ToolDoc[] = [
  {
    nombre: 'list_crops',
    tipo: 'read',
    queHace:
      'Busca en el catálogo de cultivos por palabra clave, horas de sol, estación o espaciado.',
  },
  {
    nombre: 'get_garden_state',
    tipo: 'read',
    queHace:
      'Lee las camas actuales, las colocaciones y las tareas pendientes.',
  },
  {
    nombre: 'design_bed',
    tipo: 'write',
    queHace:
      'Añade o retira cultivos celda por celda, validando sol, espaciado y reglas de compañerismo. Devuelve avisos que el agente puede usar para ajustar y reintentar.',
  },
  {
    nombre: 'suggest_plan',
    tipo: 'read',
    queHace:
      'Sugiere un plan de siembra estacional con razones para cada cultivo.',
  },
  {
    nombre: 'log_task',
    tipo: 'write',
    queHace:
      'Añade tareas de cuidado (regar, cosechar, podar…) al calendario compartido.',
  },
  {
    nombre: 'diagnose_issue',
    tipo: 'read',
    queHace:
      'Relaciona los síntomas con problemas probables y devuelve acciones de cuidado.',
  },
  {
    nombre: 'get_plant_photo',
    tipo: 'read',
    queHace:
      'Entrega al agente la foto que subiste en la página de Diagnóstico para que evalúe la salud de la planta y los problemas visibles.',
  },
  {
    nombre: 'complete_task',
    tipo: 'write',
    queHace:
      'Marca una tarea del calendario como completada; el checkbox queda marcado en la vista Calendario.',
  },
  {
    nombre: 'update_garden_settings',
    tipo: 'write',
    queHace:
      'Cambia el nombre del huerto y/o las horas de sol diarias, que son las que usa el motor para validar y sugerir.',
  },
  {
    nombre: 'undo_last_change',
    tipo: 'write',
    queHace:
      'Deshace el último cambio de diseño del lienzo (los últimos 10 pasos, tuyos o del agente).',
  },
];

/** Ejemplos de prompts: contenido editorial, no metadata de los tools. */
const EJEMPLOS: Record<string, string> = {
  list_crops: '“¿Qué cultivos van bien con sol parcial en otoño?”',
  get_garden_state: '“Muéstrame el estado actual de mi huerto.”',
  design_bed:
    '“Planta tomate, albahaca y zanahoria en la cama 1, bien espaciados.”',
  suggest_plan:
    '“Planifica mi huerto de primavera, solo tengo 4 horas de sol.”',
  log_task: '“Recuérdame regar la lechuga cada 3 días.”',
  diagnose_issue:
    '“Las hojas de mi tomate están amarillas con manchas pardas, ¿qué es?”',
  get_plant_photo:
    '“Inspecciona la foto de planta que subí y dime si está sana.”',
  complete_task: '“Marca la tarea de riego del tomate como hecha.”',
  update_garden_settings:
    '“Pon el nombre a Huerto de la Abuela y 5 horas de sol.”',
  undo_last_change: '“Deshaz el último cambio que hiciste en el lienzo.”',
};

interface FilaTool {
  nombre: string;
  lectura: boolean;
  queHace: string;
}

const FILAS_FALLBACK: FilaTool[] = TOOLS.map((tool) => ({
  nombre: tool.nombre,
  lectura: tool.tipo === 'read',
  queHace: tool.queHace,
}));

export default function Aprender() {
  const activo = webmcpDisponible();
  const [toolsReales, setToolsReales] = useState<WebmcpRegisteredTool[] | null>(
    null,
  );

  // La lista real se deriva de getTools() y se refresca con el evento
  // `toolchange` del spec: nunca puede desincronizarse de registrarTools.ts.
  useEffect(() => {
    if (!activo) return;
    const modelContext = document.modelContext;
    if (!modelContext) return;

    let vivo = true;
    const cargar = () => {
      void modelContext
        .getTools()
        .then((tools) => {
          if (vivo) setToolsReales(tools);
        })
        .catch(() => undefined);
    };
    cargar();
    modelContext.ontoolchange = cargar;

    return () => {
      vivo = false;
      modelContext.ontoolchange = null;
    };
  }, [activo]);

  const derivada = toolsReales !== null && toolsReales.length > 0;
  const filas: FilaTool[] = derivada
    ? toolsReales.map((tool) => ({
        nombre: tool.name,
        lectura: tool.annotations?.readOnlyHint === true,
        queHace: tool.description,
      }))
    : FILAS_FALLBACK;

  return (
    <Marco>
      <h1>Aprender — lo que ve el agente</h1>
      <p>
        PatchWork registra <strong>{filas.length} tools estructurados</strong>{' '}
        con el navegador a través del estándar{' '}
        <a
          href="https://webmachinelearning.github.io/webmcp/"
          target="_blank"
          rel="noreferrer"
        >
          WebMCP
        </a>
        . Cuando abres esta app en el navegador integrado de ChatGPT (o en
        Chrome 149+ con el flag <code>enable-webmcp-testing</code>), el agente
        puede llamar a estos tools en vez de clicar por la interfaz — y cada
        cambio se ve en vivo en el lienzo compartido.
      </p>

      <p className={`estado-webmcp ${activo ? 'activo' : ''}`} role="status">
        {activo
          ? 'WebMCP está activo en este navegador — el agente puede ver estos tools.'
          : 'WebMCP no detectado en este navegador. Abre la app en ChatGPT (navegador integrado) o en Chrome con el flag de WebMCP para dejar entrar al agente.'}
      </p>

      <div>
        <h2>Cómo usarlo</h2>

        <p>Hay dos formas de usar PatchWork:</p>
        <ol>
          <li>
            <strong>App de escritorio de ChatGPT</strong> (GPT-5.6 Sol/Terra):
            abre la URL publicada en el navegador integrado. Los tools se
            registran solos. Prueba:{' '}
            <em>
              “Planta tomate, albahaca y zanahoria en la cama 1, bien
              espaciados.”
            </em>
          </li>
          <li>
            <strong>Chrome 149+</strong>: activa{' '}
            <code>chrome://flags/#enable-webmcp-testing</code>, instala la{' '}
            <a
              href="https://chromewebstore.google.com/detail/webmcp-model-context-tool/gbpdfapgefenggkahomfgkhfehlcenpd"
              target="_blank"
              rel="noreferrer"
            >
              extensión oficial de WebMCP
            </a>
            , ve a la URL de PatchWork, abre la extensión, pon una API key
            compatible y empieza a interactuar con el modelo.
          </li>
        </ol>
      </div>

      <h2>Los {filas.length} tools</h2>
      {derivada ? (
        <p className="nota-deriva">
          Estas son las descripciones <strong>reales</strong> que lee el agente
          (en inglés: es su contrato), leídas con <code>getTools()</code> y
          actualizadas con el evento <code>toolchange</code>.
        </p>
      ) : null}
      <div className="rejilla-tools">
        {filas.map((tool) => (
          <article key={tool.nombre} className="tool tarjeta">
            <h3>
              <code>{tool.nombre}</code>{' '}
              <span className={`badge-tipo ${tool.lectura ? 'read' : 'write'}`}>
                {tool.lectura ? 'solo lectura' : 'escritura'}
              </span>
            </h3>
            <p>{tool.queHace}</p>
            <p className="ejemplo-tool">
              <strong>Prueba en ChatGPT:</strong> {EJEMPLOS[tool.nombre]}
            </p>
          </article>
        ))}
      </div>

      <h2>Por qué importa</h2>
      <ul>
        <li>
          <strong>Un mismo estado, dos actores.</strong> Tú haces clic en una
          celda, el agente llama a <code>design_bed</code> — ambos caen en el
          mismo store compartido, visibles al instante el uno del otro.
        </li>
        <li>
          <strong>Negociación, no adivinación.</strong> El motor de reglas
          devuelve conflictos hortícolas reales (antagonistas, espaciado, sol).
          El agente puede ajustar y reintentar hasta que el plan funcione.
        </li>
        <li>
          <strong>Confianza por visibilidad.</strong> Cada acción del agente se
          registra en el panel de actividad, así que siempre ves qué hizo y por
          qué.
        </li>
      </ul>
    </Marco>
  );
}
