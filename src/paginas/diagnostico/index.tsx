import { useState } from 'react';
import { MotorReglas } from '../../clases/MotorReglas';
import { CULTIVOS, nombreCultivoEs } from '../../datos/cultivos';
import { nombreProblemaEs } from '../../datos/problemas';
import { SINTOMAS } from '../../tipos/dominio';
import type { ResultadoDiagnostico, TipoSintoma } from '../../tipos/dominio';
import Marco from '../../componentes/marco';
import FotoPlanta from '../../componentes/foto-planta';
import './diagnostico.css';

const motor = new MotorReglas();

const ETIQUETAS_SINTOMAS: Record<TipoSintoma, string> = {
  yellowing: 'Hojas amarillentas',
  brown_spots: 'Manchas pardas',
  black_spots: 'Manchas negras',
  wilting: 'Marchitez',
  holes: 'Agujeros en las hojas',
  chewed: 'Bordes mordidos',
  white_powder: 'Polvo blanco',
  sticky: 'Residuo pegajoso',
  curling: 'Hojas enrolladas',
  stunted: 'Crecimiento raquítico',
  rot: 'Pudrición',
  mottled: 'Color moteado',
};

const COLOR_SEVERIDAD: Record<ResultadoDiagnostico['severity'], string> = {
  low: 'severidad-baja',
  medium: 'severidad-media',
  high: 'severidad-alta',
};

const SEVERIDAD_ES: Record<ResultadoDiagnostico['severity'], string> = {
  low: 'baja',
  medium: 'media',
  high: 'alta',
};

function Diagnostico() {
  const [cultivoSeleccionado, setCultivoSeleccionado] =
    useState<string>('tomato');
  const [sintomasActivos, setSintomasActivos] = useState<Set<TipoSintoma>>(
    new Set(),
  );

  function alternarSintoma(sintoma: TipoSintoma) {
    setSintomasActivos((previos) => {
      const nuevos = new Set(previos);
      if (nuevos.has(sintoma)) {
        nuevos.delete(sintoma);
      } else {
        nuevos.add(sintoma);
      }
      return nuevos;
    });
  }

  const resultados = motor.diagnosticar(cultivoSeleccionado, [
    ...sintomasActivos,
  ]);

  return (
    <Marco>
      <h1>Diagnóstico</h1>
      <p className="intro-diagnostico">
        Selecciona el cultivo afectado y los síntomas que ves. El motor de
        reglas los compara con una base de conocimiento de problemas comunes y
        sugiere acciones de cuidado.
      </p>

      <div className="diagnostico-layout">
        <div>
          <FotoPlanta cropId={cultivoSeleccionado} />

          <div className="tarjeta panel-controles">
            <label htmlFor="cultivo-diagnostico" className="etiqueta-control">
              Cultivo afectado
            </label>
            <select
              id="cultivo-diagnostico"
              value={cultivoSeleccionado}
              onChange={(evento) => setCultivoSeleccionado(evento.target.value)}
            >
              {CULTIVOS.map((cultivo) => (
                <option key={cultivo.id} value={cultivo.id}>
                  {cultivo.emoji} {nombreCultivoEs(cultivo)}
                </option>
              ))}
            </select>

            <fieldset className="grupo-sintomas">
              <legend>Síntomas</legend>
              <div className="chips-sintomas">
                {SINTOMAS.map((sintoma) => {
                  const activo = sintomasActivos.has(sintoma);
                  return (
                    <button
                      key={sintoma}
                      type="button"
                      className={activo ? 'chip activo' : 'chip'}
                      aria-pressed={activo}
                      onClick={() => alternarSintoma(sintoma)}
                    >
                      {ETIQUETAS_SINTOMAS[sintoma]}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <section
            className="resultados"
            aria-label="Resultados del diagnóstico"
            aria-live="polite"
          >
            {sintomasActivos.size === 0 ? (
              <p className="sin-resultados">
                Selecciona al menos un síntoma para obtener un diagnóstico.
              </p>
            ) : resultados.length === 0 ? (
              <p className="sin-resultados">
                No hay coincidencias con esos síntomas. Prueba a añadir más, o
                mira la página Aprender para ver qué puede hacer el agente.
              </p>
            ) : (
              <ul className="lista-diagnosticos">
                {resultados.map((resultado) => (
                  <li key={resultado.issueId} className="diagnostico tarjeta">
                    <div className="cabecera-diagnostico">
                      <h2>{nombreProblemaEs(resultado)}</h2>
                      <span
                        className={`severidad ${COLOR_SEVERIDAD[resultado.severity]}`}
                      >
                        severidad {SEVERIDAD_ES[resultado.severity]}
                      </span>
                      <span className="confianza">
                        {Math.round(resultado.confidence * 100)}% de
                        coincidencia
                      </span>
                    </div>
                    <p className="sintomas-coincidentes">
                      <strong>Coincide con:</strong>{' '}
                      {resultado.matchedSymptoms
                        .map((sintoma) =>
                          ETIQUETAS_SINTOMAS[sintoma].toLowerCase(),
                        )
                        .join(', ')}
                    </p>
                    <ul className="lista-acciones">
                      {resultado.actions.map((accion) => (
                        <li key={accion}>{accion}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside
          className="tarjeta sugerencia-agente"
          aria-label="Pregúntale a tu agente"
        >
          <h2>Pregúntale a tu agente</h2>
          <p>
            Abre PatchWork en ChatGPT y deja que el agente diagnostique por ti.
            Prueba con prompts como:
          </p>
          <ul>
            <li>
              “Inspecciona la foto de planta que subí y dime si está sana.”
            </li>
            <li>
              “Las hojas de mi tomate están amarillas con manchas pardas.
              Diagnostícalas.”
            </li>
            <li>“Revisa el estado del huerto y dime qué necesita riego.”</li>
            <li>“Planifica un huerto de otoño con 4 horas de sol.”</li>
          </ul>
          <p className="nota-agente">
            El agente usa el mismo motor de reglas que ves aquí, con la tool{' '}
            <code>diagnose_issue</code> — y lee tu foto con{' '}
            <code>get_plant_photo</code>.
          </p>
        </aside>
      </div>
    </Marco>
  );
}

export default Diagnostico;
