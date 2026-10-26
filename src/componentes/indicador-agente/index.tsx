import { useJardinStore } from '../../store/jardin';

/**
 * Banner flotante que muestra el tool que el agente está ejecutando
 * ahora mismo (evento `toolactivated` del spec WebMCP).
 */
export default function IndicadorAgente() {
  const agenteActivo = useJardinStore((estado) => estado.agenteActivo);

  if (!agenteActivo) return null;

  return (
    <div className="indicador-agente" role="status" aria-live="polite">
      <span className="pulso" aria-hidden="true" />
      El agente está trabajando en <code>{agenteActivo}</code>…
    </div>
  );
}
