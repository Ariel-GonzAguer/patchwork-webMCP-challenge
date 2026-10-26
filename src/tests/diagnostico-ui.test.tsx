import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Diagnostico from '../paginas/diagnostico';
import { useJardinStore } from '../store/jardin';

vi.mock('@arielgonzaguer/michi-router', () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}));

describe('página Diagnóstico', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useJardinStore.getState().reiniciarJardin();
  });

  it('renderiza el selector de cultivo con todos los cultivos', () => {
    render(<Diagnostico />);
    const selector = screen.getByLabelText('Cultivo afectado');
    expect(selector).toBeInTheDocument();
    expect(
      (selector as HTMLSelectElement).options.length,
    ).toBeGreaterThanOrEqual(24);
  });

  it('muestra el mensaje inicial pidiendo síntomas', () => {
    render(<Diagnostico />);
    expect(
      screen.getByText(/Selecciona al menos un síntoma/),
    ).toBeInTheDocument();
  });

  it('los chips de síntomas tienen aria-pressed', () => {
    render(<Diagnostico />);
    const chip = screen.getByRole('button', { name: 'Hojas amarillentas' });
    expect(chip).toHaveAttribute('aria-pressed', 'false');
  });

  it('diagnostica mildiu temprano al seleccionar síntomas de tomate', async () => {
    const usuario = userEvent.setup();
    render(<Diagnostico />);

    await usuario.click(
      screen.getByRole('button', { name: 'Hojas amarillentas' }),
    );
    await usuario.click(screen.getByRole('button', { name: 'Manchas pardas' }));

    expect(screen.getByText('Mildiu temprano')).toBeInTheDocument();
    expect(
      screen.getByLabelText('Resultados del diagnóstico'),
    ).toHaveTextContent('Elimina las hojas afectadas');
  });

  it('alterna el estado del chip al hacer click dos veces', async () => {
    const usuario = userEvent.setup();
    render(<Diagnostico />);

    const chip = screen.getByRole('button', { name: 'Polvo blanco' });
    await usuario.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');

    await usuario.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'false');
  });

  it('muestra la severidad y el porcentaje de coincidencia', async () => {
    const usuario = userEvent.setup();
    render(<Diagnostico />);

    await usuario.click(screen.getByRole('button', { name: 'Manchas pardas' }));
    await usuario.click(screen.getByRole('button', { name: 'Marchitez' }));

    expect(screen.getAllByText(/severidad/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\d+% de coincidencia/).length).toBeGreaterThan(
      0,
    );
  });

  it('muestra el panel "Pregúntale a tu agente" con prompts', () => {
    render(<Diagnostico />);
    expect(screen.getByLabelText('Pregúntale a tu agente')).toHaveTextContent(
      'Diagnostícalas',
    );
  });
});

describe('subida de foto de planta', () => {
  beforeEach(() => {
    useJardinStore.getState().reiniciarJardin();
  });

  it('permite subir una foto, ver el preview y quitarla', async () => {
    const usuario = userEvent.setup();
    render(<Diagnostico />);

    const archivo = new File(['imagen'], 'planta.png', { type: 'image/png' });
    await usuario.upload(
      screen.getByLabelText('Foto de la planta (máx. 2 MB)'),
      archivo,
    );

    const preview = await screen.findByAltText(/Foto de planta subida/);
    expect(preview).toBeInTheDocument();
    expect(useJardinStore.getState().fotoActual?.fileName).toBe('planta.png');

    await usuario.click(screen.getByRole('button', { name: 'Quitar foto' }));
    expect(
      screen.queryByAltText(/Foto de planta subida/),
    ).not.toBeInTheDocument();
    expect(useJardinStore.getState().fotoActual).toBeNull();
  });

  it('rechaza archivos que no son imagen con role=alert', async () => {
    const usuario = userEvent.setup({ applyAccept: false });
    render(<Diagnostico />);

    const archivo = new File(['texto'], 'notas.txt', { type: 'text/plain' });
    await usuario.upload(
      screen.getByLabelText('Foto de la planta (máx. 2 MB)'),
      archivo,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Elige un archivo de imagen',
    );
    expect(useJardinStore.getState().fotoActual).toBeNull();
  });

  it('rechaza imágenes de más de 2 MB', async () => {
    const usuario = userEvent.setup();
    render(<Diagnostico />);

    const archivo = new File(['x'], 'enorme.png', { type: 'image/png' });
    Object.defineProperty(archivo, 'size', { value: 3 * 1024 * 1024 });
    await usuario.upload(
      screen.getByLabelText('Foto de la planta (máx. 2 MB)'),
      archivo,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('el límite es 2 MB');
    expect(useJardinStore.getState().fotoActual).toBeNull();
  });
});
