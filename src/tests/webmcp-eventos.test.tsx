/* eslint-disable @typescript-eslint/require-await --
   El fake de `document.modelContext` simula las promises del contrato WebMCP. */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, renderHook } from '@testing-library/react';
import { useWebmcp } from '../hooks/useWebmcp';
import { registrarToolsWebmcp } from '../webmcp/registrarTools';
import { useJardinStore } from '../store/jardin';
import IndicadorAgente from '../componentes/indicador-agente';

type ExecuteFake = (
  input: Record<string, unknown>,
  options?: { signal: AbortSignal },
) => Promise<unknown>;

interface FakeModelContext {
  registerTool: (
    tool: { name: string; execute: ExecuteFake },
    options?: { signal?: AbortSignal },
  ) => Promise<void>;
  getTools: () => Promise<unknown[]>;
  ontoolchange: ((evento: Event) => void) | null;
  ontoolactivated: ((evento: Event) => void) | null;
  ontoolcancel: ((evento: Event) => void) | null;
  tools: Map<string, { execute: ExecuteFake }>;
}

function crearEvento(tipo: string, toolName: string): Event {
  const evento = new Event(tipo);
  Object.defineProperty(evento, 'toolName', { value: toolName });
  return evento;
}

let fake: FakeModelContext;

beforeEach(() => {
  const tools = new Map<string, { execute: ExecuteFake }>();

  fake = {
    tools,
    registerTool: async (tool, options) => {
      tools.set(tool.name, { execute: tool.execute });
      // Simula el spec §4.2.3: abortar el signal de registro desregistra.
      options?.signal?.addEventListener(
        'abort',
        () => tools.delete(tool.name),
        { once: true },
      );
    },
    getTools: async () => [...tools.keys()],
    ontoolchange: null,
    ontoolactivated: null,
    ontoolcancel: null,
  };

  Object.defineProperty(document, 'modelContext', {
    value: fake,
    configurable: true,
  });

  useJardinStore.getState().reiniciarJardin();
});

afterEach(() => {
  Object.defineProperty(document, 'modelContext', {
    value: undefined,
    configurable: true,
  });
  useJardinStore.getState().reiniciarJardin();
});

describe('estado transitorio del agente', () => {
  it('setAgenteActivo marca y desmarca el tool en ejecución', () => {
    useJardinStore.getState().setAgenteActivo('design_bed');
    expect(useJardinStore.getState().agenteActivo).toBe('design_bed');

    useJardinStore.getState().setAgenteActivo(null);
    expect(useJardinStore.getState().agenteActivo).toBeNull();
  });

  it('reiniciarJardin limpia agenteActivo', () => {
    useJardinStore.getState().setAgenteActivo('log_task');
    useJardinStore.getState().reiniciarJardin();
    expect(useJardinStore.getState().agenteActivo).toBeNull();
  });
});

describe('eventos del spec WebMCP (useWebmcp)', () => {
  it('toolactivated activa el indicador de agente', () => {
    renderHook(() => useWebmcp());

    fake.ontoolactivated?.(crearEvento('toolactivated', 'design_bed'));

    expect(useJardinStore.getState().agenteActivo).toBe('design_bed');
  });

  it('toolcancel desactiva el indicador y registra la cancelación', () => {
    renderHook(() => useWebmcp());
    fake.ontoolactivated?.(crearEvento('toolactivated', 'log_task'));

    fake.ontoolcancel?.(crearEvento('toolcancel', 'log_task'));

    expect(useJardinStore.getState().agenteActivo).toBeNull();
    const entrada = useJardinStore
      .getState()
      .log.find((e) => e.tool === 'log_task' && e.actor === 'agent');
    expect(entrada?.message).toContain('cancelada');
  });

  it('desmontar el hook desengancha los listeners', () => {
    const { unmount } = renderHook(() => useWebmcp());
    unmount();

    expect(fake.ontoolactivated).toBeNull();
    expect(fake.ontoolcancel).toBeNull();
  });

  it('desmontar desregistra los tools y remontar vuelve a registrar', async () => {
    const { unmount } = renderHook(() => useWebmcp());

    await vi.waitFor(() => expect(fake.tools.size).toBe(10));
    unmount();
    expect(fake.tools.size).toBe(0);

    // Caso StrictMode: el remontaje registra desde cero, sin duplicados.
    renderHook(() => useWebmcp());
    await vi.waitFor(() => expect(fake.tools.size).toBe(10));
  });
});

describe('limpieza del indicador al terminar un tool', () => {
  it('execute apaga agenteActivo cuando coincide con el tool', async () => {
    await registrarToolsWebmcp();
    useJardinStore.getState().setAgenteActivo('design_bed');

    await fake.tools.get('design_bed')!.execute({
      bed: 1,
      mode: 'add',
      placements: [{ crop_id: 'tomato', x: 0, y: 0 }],
    });

    expect(useJardinStore.getState().agenteActivo).toBeNull();
  });

  it('execute no toca agenteActivo de otro tool en paralelo', async () => {
    await registrarToolsWebmcp();
    useJardinStore.getState().setAgenteActivo('suggest_plan');

    await fake.tools.get('design_bed')!.execute({
      bed: 1,
      mode: 'add',
      placements: [{ crop_id: 'tomato', x: 0, y: 0 }],
    });

    expect(useJardinStore.getState().agenteActivo).toBe('suggest_plan');
  });
});

describe('indicador de agente en la UI', () => {
  it('no se muestra cuando el agente no está trabajando', () => {
    const { queryByRole } = render(<IndicadorAgente />);
    expect(queryByRole('status')).toBeNull();
  });

  it('anuncia el tool en ejecución con role=status y aria-live', () => {
    act(() => useJardinStore.getState().setAgenteActivo('design_bed'));

    const { getByRole } = render(<IndicadorAgente />);
    const indicador = getByRole('status');
    expect(indicador).toHaveAttribute('aria-live', 'polite');
    expect(indicador).toHaveTextContent('design_bed');
  });
});
