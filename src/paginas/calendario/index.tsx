import { useJardinStore } from '../../store/jardin';
import { buscarCultivo, nombreCultivoEs } from '../../datos/cultivos';
import type { TipoTarea } from '../../tipos/dominio';
import Marco from '../../componentes/marco';
import './calendario.css';

const ICONOS_TAREA: Record<TipoTarea, string> = {
  water: '💧',
  fertilize: '🧪',
  harvest: '🧺',
  prune: '✂️',
  observe: '🔍',
};

const ETIQUETAS_TAREA: Record<TipoTarea, string> = {
  water: 'Regar',
  fertilize: 'Abonar',
  harvest: 'Cosechar',
  prune: 'Podar',
  observe: 'Observar',
};

function Calendario() {
  const tasks = useJardinStore((estado) => estado.tasks);
  const completarTarea = useJardinStore((estado) => estado.completarTarea);
  const gardenName = useJardinStore((estado) => estado.gardenName);

  const ordenadas = [...tasks].sort(
    (a, b) => a.dueDay - b.dueDay || Number(a.done) - Number(b.done),
  );
  const pendientes = ordenadas.filter((t) => !t.done).length;

  return (
    <Marco>
      <h1>Calendario</h1>
      <p className="subtitulo-calendario">
        {gardenName} — {pendientes} tarea{pendientes === 1 ? '' : 's'} pendiente
        {pendientes === 1 ? '' : 's'}
      </p>

      {ordenadas.length === 0 ? (
        <p className="log-vacio">
          Aún no hay tareas. Planta algo en el huerto y las tareas de cuidado
          aparecerán aquí.
        </p>
      ) : (
        <ul className="lista-tareas" aria-label="Tareas del huerto">
          {ordenadas.map((tarea) => {
            const cultivo = tarea.cropId
              ? buscarCultivo(tarea.cropId)
              : undefined;
            const nombreCultivo = cultivo ? nombreCultivoEs(cultivo) : '';
            return (
              <li
                key={tarea.id}
                className={`tarea ${tarea.done ? 'hecha' : ''}`}
              >
                <label className="etiqueta-tarea">
                  <input
                    type="checkbox"
                    checked={tarea.done}
                    onChange={() => completarTarea(tarea.id)}
                    aria-label={`Marcar ${ETIQUETAS_TAREA[tarea.type].toLowerCase()} ${nombreCultivo} como ${tarea.done ? 'pendiente' : 'hecha'}`}
                  />
                  <span className="icono-tarea">
                    {ICONOS_TAREA[tarea.type]}
                  </span>
                  <span className="texto-tarea">
                    <strong>{ETIQUETAS_TAREA[tarea.type]}</strong>
                    {cultivo ? ` ${cultivo.emoji} ${nombreCultivo}` : ''}
                    {tarea.note ? ` — ${tarea.note}` : ''}
                  </span>
                  <span className="dia-tarea">Día {tarea.dueDay}</span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </Marco>
  );
}

export default Calendario;
