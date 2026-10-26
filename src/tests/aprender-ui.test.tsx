/* eslint-disable @typescript-eslint/require-await --
   El fake de `document.modelContext` simula las promises del contrato WebMCP. */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import Aprender from '../paginas/aprender';

vi.mock('@arielgonzaguer/michi-router', () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}));

interface ToolFake {
  name: string;
  title?: string;
  description: string;
  annotations?: { readOnlyHint?: boolean };
}

interface FakeModelContext {
  registerTool: () => Promise<void>;
  getTools: () => Promise<ToolFake[]>;
  ontoolchange: ((evento: Event) => void) | null;
  herramientas: ToolFake[];
}

function instalarModelContextFake(herramientas: ToolFake[]): FakeModelContext {
  const fake: FakeModelContext = {
    herramientas,
    registerTool: async () => undefined,
    getTools: async () => fake.herramientas,
    ontoolchange: null,
  };

  Object.defineProperty(document, 'modelContext', {
    value: fake,
    configurable: true,
  });
  return fake;
}

function quitarModelContext() {
  Object.defineProperty(document, 'modelContext', {
    value: undefined,
    configurable: true,
  });
}

afterEach(() => {
  quitarModelContext();
});

describe('página Aprender', () => {
  it('sin WebMCP muestra el fallback estático con los 10 tools', () => {
    render(<Aprender />);

    expect(
      screen.getByText(/no detectado en este navegador/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Busca en el catálogo de cultivos/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/leídas con/)).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(10);
  });

  it('con WebMCP deriva la lista de getTools() con las descripciones reales', async () => {
    instalarModelContextFake([
      {
        name: 'list_crops',
        description: 'REAL: search the crop catalog',
        annotations: { readOnlyHint: true },
      },
      {
        name: 'design_bed',
        description: 'REAL: design a bed cell by cell',
      },
    ]);
    render(<Aprender />);

    expect(
      await screen.findByText('REAL: search the crop catalog'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('REAL: design a bed cell by cell'),
    ).toBeInTheDocument();
    expect(screen.getByText(/leídas con/)).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);

    const badges = screen.getAllByText('solo lectura');
    expect(badges).toHaveLength(1);
  });

  it('toolchange refresca la lista desde getTools()', async () => {
    const fake = instalarModelContextFake([
      { name: 'list_crops', description: 'versión 1' },
    ]);
    render(<Aprender />);
    await screen.findByText('versión 1');

    fake.herramientas = [
      {
        name: 'nuevo_tool',
        description: 'versión 2',
        annotations: { readOnlyHint: true },
      },
    ];
    act(() => fake.ontoolchange?.(new Event('toolchange')));

    expect(await screen.findByText('versión 2')).toBeInTheDocument();
    expect(screen.queryByText('versión 1')).not.toBeInTheDocument();
  });

  it('un getTools vacío mantiene el fallback (registro aún no terminado)', async () => {
    instalarModelContextFake([]);
    render(<Aprender />);

    expect(
      await screen.findByText(/Busca en el catálogo de cultivos/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/leídas con/)).not.toBeInTheDocument();
  });
});
