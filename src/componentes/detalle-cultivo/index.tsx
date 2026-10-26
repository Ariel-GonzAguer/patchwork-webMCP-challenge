import { buscarCultivo, nombreCultivoEs } from '../../datos/cultivos';
import type { Estacion, NecesidadAgua } from '../../tipos/dominio';

interface DetalleCultivoProps {
  cultivoId: string;
}

const ETIQUETAS_SOL: Record<string, string> = {
  full: 'Sol pleno (6h+)',
  partial: 'Sol parcial (4-5h)',
  shade: 'Sombra (<4h)',
};

const ETIQUETAS_AGUA: Record<NecesidadAgua, string> = {
  low: 'poca',
  medium: 'media',
  high: 'alta',
};

const ETIQUETAS_TEMPORADA: Record<Estacion, string> = {
  spring: 'primavera',
  summer: 'verano',
  fall: 'otoño',
  winter: 'invierno',
};

export default function DetalleCultivo({ cultivoId }: DetalleCultivoProps) {
  const cultivo = buscarCultivo(cultivoId);

  if (!cultivo) return null;

  return (
    <section
      className="detalle-cultivo tarjeta"
      aria-label={`Detalles de ${nombreCultivoEs(cultivo)}`}
    >
      <h2>
        {cultivo.emoji} {nombreCultivoEs(cultivo)}
      </h2>
      <ul className="lista-datos">
        <li>
          <strong>Sol:</strong> {ETIQUETAS_SOL[cultivo.sunNeed]}
        </li>
        <li>
          <strong>Espaciado:</strong> {cultivo.spacingCm} cm
        </li>
        <li>
          <strong>Agua:</strong> {ETIQUETAS_AGUA[cultivo.waterNeeds]}
        </li>
        <li>
          <strong>Tiempo hasta la cosecha:</strong> ~{cultivo.daysToMaturity}{' '}
          días
        </li>
        <li>
          <strong>Temporadas:</strong>{' '}
          {cultivo.seasons.map((s) => ETIQUETAS_TEMPORADA[s]).join(', ')}
        </li>
        <li>
          <strong>Buenas compañeras:</strong>{' '}
          {cultivo.companions.length > 0
            ? cultivo.companions
                .map((id) => {
                  const vecino = buscarCultivo(id);
                  return vecino ? nombreCultivoEs(vecino) : id;
                })
                .join(', ')
            : 'Ninguna'}
        </li>
        <li>
          <strong>Evitar:</strong>{' '}
          {cultivo.antagonists.length > 0
            ? cultivo.antagonists
                .map((id) => {
                  const vecino = buscarCultivo(id);
                  return vecino ? nombreCultivoEs(vecino) : id;
                })
                .join(', ')
            : 'Ninguna'}
        </li>
      </ul>
    </section>
  );
}
