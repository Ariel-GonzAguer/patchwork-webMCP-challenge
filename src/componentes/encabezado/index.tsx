import { Link } from '@arielgonzaguer/michi-router';
import IndicadorWebmcp from '../indicador-webmcp';

const enlaces = [
  { a: '/', etiqueta: 'Huerto' },
  { a: '/calendario', etiqueta: 'Calendario' },
  { a: '/diagnostico', etiqueta: 'Diagnóstico' },
  { a: '/aprender', etiqueta: 'Aprender' },
] as const;

export default function Encabezado() {
  return (
    <header className="encabezado">
      <span className="marca" aria-label="Inicio de PatchWork">
        🌱 PatchWork
      </span>
      <nav aria-label="Navegación principal" className="nav-principal">
        {enlaces.map(({ a, etiqueta }) => (
          <Link key={a} to={a}>
            {etiqueta}
          </Link>
        ))}
      </nav>
      <IndicadorWebmcp />
    </header>
  );
}
