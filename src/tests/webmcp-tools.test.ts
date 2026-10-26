/* eslint-disable @typescript-eslint/require-await --
   El fake de `document.modelContext` expone `registerTool` y `getTools` como
   `async` para coincidir con la firma real del contrato de WebMCP. */

import { beforeEach, describe, expect, it } from 'vitest';
import { registrarToolsWebmcp } from '../webmcp/registrarTools';
import { useJardinStore } from '../store/jardin';

interface ToolRegistrada {
  name: string;
  description: string;
  inputSchema?: Record<string, unknown>;
  annotations?: {
    readOnlyHint?: boolean;
    untrustedContentHint?: boolean;
    consequentialHint?: boolean;
    debugging?: boolean;
  };
  execute: (
    input: Record<string, unknown>,
    options?: { signal: AbortSignal },
  ) => Promise<unknown>;
}

/**
 * Instala un `document.modelContext` fake y devuelve los tools registrados
 * para poder ejecutarlos como lo haría el agente del navegador.
 */
async function instalarModelContextFake(): Promise<
  Map<string, ToolRegistrada>
> {
  const tools = new Map<string, ToolRegistrada>();

  const modelContext = {
    registerTool: async (tool: ToolRegistrada) => {
      tools.set(tool.name, tool);
    },
    getTools: async () => [...tools.values()],
  };

  Object.defineProperty(document, 'modelContext', {
    value: modelContext,
    configurable: true,
  });

  await registrarToolsWebmcp();
  return tools;
}

function quitarModelContext() {
  Object.defineProperty(document, 'modelContext', {
    value: undefined,
    configurable: true,
  });
}

beforeEach(() => {
  useJardinStore.getState().reiniciarJardin();
});

describe('registrarToolsWebmcp', () => {
  it('registra los 10 tools con sus schemas', async () => {
    const tools = await instalarModelContextFake();
    expect(tools.size).toBe(10);
    for (const nombre of [
      'list_crops',
      'get_garden_state',
      'design_bed',
      'suggest_plan',
      'log_task',
      'diagnose_issue',
      'get_plant_photo',
      'complete_task',
      'update_garden_settings',
      'undo_last_change',
    ]) {
      expect(tools.has(nombre), `falta ${nombre}`).toBe(true);
    }
  });

  it('declara required en los schemas que exigen parámetros', async () => {
    const tools = await instalarModelContextFake();
    const requerido = (nombre: string) =>
      (tools.get(nombre)?.inputSchema as { required?: string[] } | undefined)
        ?.required;

    expect(requerido('design_bed')).toEqual(['bed', 'mode', 'placements']);
    expect(requerido('log_task')).toEqual(['type']);
    expect(requerido('diagnose_issue')).toEqual(['symptoms']);
    expect(requerido('complete_task')).toEqual(['task_id']);

    // Tools con todos los parámetros opcionales no declaran required.
    expect(requerido('list_crops')).toBeUndefined();
    expect(requerido('suggest_plan')).toBeUndefined();
    expect(requerido('update_garden_settings')).toBeUndefined();
  });

  it('no rompe cuando WebMCP no está disponible', async () => {
    quitarModelContext();
    await expect(registrarToolsWebmcp()).resolves.toBeUndefined();
  });

  it('anota correctamente readOnlyHint en los tools de lectura', async () => {
    const tools = await instalarModelContextFake();
    expect(tools.get('list_crops')?.annotations?.readOnlyHint).toBe(true);
    expect(tools.get('design_bed')?.annotations?.readOnlyHint).toBeUndefined();
  });

  it('marca consequentialHint en los tools que mutan el huerto', async () => {
    const tools = await instalarModelContextFake();
    expect(tools.get('design_bed')?.annotations?.consequentialHint).toBe(true);
    expect(tools.get('log_task')?.annotations?.consequentialHint).toBe(true);
    expect(tools.get('list_crops')?.annotations?.consequentialHint).toBe(
      undefined,
    );
    expect(tools.get('suggest_plan')?.annotations?.consequentialHint).toBe(
      undefined,
    );
  });

  it('marca untrustedContentHint donde la salida lleva texto libre', async () => {
    const tools = await instalarModelContextFake();
    expect(tools.get('get_garden_state')?.annotations).toMatchObject({
      readOnlyHint: true,
      untrustedContentHint: true,
    });
    expect(
      tools.get('list_crops')?.annotations?.untrustedContentHint,
    ).toBeUndefined();
  });

  it('no usa debugging en tools de usuario final', async () => {
    const tools = await instalarModelContextFake();
    for (const tool of tools.values()) {
      expect(tool.annotations?.debugging).toBeUndefined();
    }
  });
});

describe('tool list_crops', () => {
  it('filtra por estación y sol', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('list_crops')!.execute({
      season: 'winter',
      sun_hours: 8,
    })) as { count: number; crops: { id: string }[] };

    expect(resultado.count).toBeGreaterThan(0);
    for (const cultivo of resultado.crops) {
      expect(['garlic'].includes(cultivo.id)).toBe(true);
    }
  });

  it('filtra por query parcial', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools
      .get('list_crops')!
      .execute({ query: 'tom' })) as {
      crops: { id: string }[];
    };
    expect(resultado.crops.map((c) => c.id)).toEqual(['tomato']);
  });

  it('devuelve todo el catálogo sin filtros', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('list_crops')!.execute({})) as {
      count: number;
    };
    expect(resultado.count).toBeGreaterThanOrEqual(24);
  });
});

describe('tool get_garden_state', () => {
  it('refleja las colocaciones actuales del huerto', async () => {
    useJardinStore
      .getState()
      .colocar(0, { crop_id: 'tomato', x: 0, y: 0 }, 'human', null, 0, '');

    const tools = await instalarModelContextFake();
    const estado = (await tools.get('get_garden_state')!.execute({})) as {
      beds: { placements: { crop_id: string }[] }[];
      grid: { width: number; height: number };
    };

    expect(estado.beds[0]?.placements).toHaveLength(1);
    expect(estado.beds[0]?.placements[0]?.crop_id).toBe('tomato');
    expect(estado.grid).toEqual({ width: 4, height: 6 });
  });
});

describe('tool design_bed', () => {
  it('aplica colocaciones válidas y las refleja en el store', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('design_bed')!.execute({
      bed: 1,
      mode: 'add',
      placements: [{ crop_id: 'tomato', x: 0, y: 0 }],
    })) as { applied: string[]; warnings: string[] };

    expect(resultado.applied).toContain('tomato at (0, 0)');
    expect(useJardinStore.getState().beds[0]).toContainEqual({
      crop_id: 'tomato',
      x: 0,
      y: 0,
    });
  });

  it('devuelve warnings para antagonistas', async () => {
    useJardinStore
      .getState()
      .colocar(0, { crop_id: 'potato', x: 1, y: 0 }, 'human', null, 0, '');

    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('design_bed')!.execute({
      bed: 1,
      mode: 'add',
      placements: [{ crop_id: 'tomato', x: 0, y: 0 }],
    })) as { warnings: string[] };

    expect(resultado.warnings.some((w) => /malas compañeras/i.test(w))).toBe(
      true,
    );
  });

  it('rechaza cultivos desconocidos con error', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('design_bed')!.execute({
      bed: 1,
      mode: 'add',
      placements: [{ crop_id: 'nope', x: 0, y: 0 }],
    })) as { error?: string };

    expect(resultado.error).toContain('Unknown crop_id');
  });

  it('valida que bed esté en rango', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('design_bed')!.execute({
      bed: 9,
      mode: 'add',
      placements: [{ crop_id: 'tomato', x: 0, y: 0 }],
    })) as { error?: string };

    expect(resultado.error).toContain('bed must be an integer');
  });

  it('registra la acción del agente en el activity log', async () => {
    const tools = await instalarModelContextFake();
    await tools.get('design_bed')!.execute({
      bed: 1,
      mode: 'add',
      placements: [{ crop_id: 'basil', x: 1, y: 1 }],
    });

    const log = useJardinStore.getState().log;
    const entradaAgente = log.find(
      (e) => e.actor === 'agent' && e.tool === 'design_bed',
    );
    expect(entradaAgente).toBeDefined();
    expect(entradaAgente?.message).toContain('basil');
  });

  it('modo remove elimina una celda ocupada', async () => {
    useJardinStore
      .getState()
      .colocar(0, { crop_id: 'tomato', x: 0, y: 0 }, 'human', null, 0, '');

    const tools = await instalarModelContextFake();
    await tools.get('design_bed')!.execute({
      bed: 1,
      mode: 'remove',
      placements: [{ crop_id: '', x: 0, y: 0 }],
    });

    expect(useJardinStore.getState().beds[0]).toHaveLength(0);
  });
});

describe('tool suggest_plan', () => {
  it('sugiere solo cultivos de la estación', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('suggest_plan')!.execute({
      season: 'summer',
      sun_hours: 8,
      bed_count: 2,
    })) as { plan: { crop_id: string }[] };

    expect(resultado.plan.length).toBeGreaterThan(0);
  });

  it('cada sugerencia incluye rationale', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('suggest_plan')!.execute({
      season: 'summer',
      sun_hours: 8,
      bed_count: 2,
    })) as { plan: { rationale: string[] }[] };

    for (const s of resultado.plan) {
      expect(s.rationale.length).toBeGreaterThan(0);
    }
  });

  it('usa la estación actual cuando no se indica', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('suggest_plan')!.execute({
      sun_hours: 8,
      bed_count: 1,
    })) as { season: string; plan: unknown[] };

    expect(['spring', 'summer', 'fall', 'winter']).toContain(resultado.season);
    expect(resultado.plan.length).toBeGreaterThan(0);
  });

  it('prioriza preferencias', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('suggest_plan')!.execute({
      season: 'spring',
      sun_hours: 8,
      bed_count: 1,
      preferences: ['radish'],
    })) as { plan: { crop_id: string }[] };

    expect(resultado.plan[0]?.crop_id).toBe('radish');
  });
});

describe('tool log_task', () => {
  it('registra una tarea pendiente', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('log_task')!.execute({
      type: 'water',
      crop_id: 'tomato',
      note: 'Deep watering',
      due_day: 2,
    })) as { pendingTaskCount: number };

    expect(resultado.pendingTaskCount).toBe(1);
    const tarea = useJardinStore.getState().tasks[0];
    expect(tarea?.type).toBe('water');
    expect(tarea?.dueDay).toBe(2);
  });

  it('rechaza tipos de tarea inválidos', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('log_task')!.execute({
      type: 'dance',
    })) as { error?: string };

    expect(resultado.error).toContain('type must be one of');
  });

  it('rechaza crop_id desconocido', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('log_task')!.execute({
      type: 'water',
      crop_id: 'nope',
    })) as { error?: string };

    expect(resultado.error).toContain('Unknown crop_id');
  });
});

describe('tool diagnose_issue', () => {
  it('diagnostica mildiu temprano en tomate', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('diagnose_issue')!.execute({
      crop_id: 'tomato',
      symptoms: ['brown_spots', 'yellowing'],
    })) as { candidates: { issue_id: string; confidence: number }[] };

    expect(resultado.candidates[0]?.issue_id).toBe('early_blight');
    expect(resultado.candidates[0]?.confidence).toBeGreaterThan(0.5);
  });

  it('rechaza llamadas sin síntomas', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('diagnose_issue')!.execute({
      crop_id: 'tomato',
      symptoms: [],
    })) as { error?: string };

    expect(resultado.error).toContain('symptoms must include');
  });

  it('ignora síntomas inválidos y filtra', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('diagnose_issue')!.execute({
      crop_id: null,
      symptoms: ['white_powder', 'not-a-symptom'],
    })) as { candidates: { name: string }[] };

    expect(resultado.candidates.length).toBeGreaterThan(0);
    expect(resultado.candidates[0]?.name).toBe('Powdery Mildew');
  });
});

describe('cancelación con AbortSignal', () => {
  it('rechaza sin mutar el store si la ejecución llega ya abortada', async () => {
    const tools = await instalarModelContextFake();
    const controlador = new AbortController();
    controlador.abort();

    await expect(
      tools.get('design_bed')!.execute(
        {
          bed: 1,
          mode: 'add',
          placements: [{ crop_id: 'tomato', x: 0, y: 0 }],
        },
        { signal: controlador.signal },
      ),
    ).rejects.toMatchObject({ name: 'AbortError' });

    expect(useJardinStore.getState().beds[0]).toHaveLength(0);
    expect(
      useJardinStore.getState().log.some((e) => e.tool === 'design_bed'),
    ).toBe(false);
  });

  it('aborta a mitad de design_bed aplicando solo las colocaciones previas', async () => {
    const tools = await instalarModelContextFake();

    // Signal que se "aborta" tras la primera lectura (la del wrapper) y la
    // segunda (primera colocación): la segunda colocación no debe aplicarse.
    let lecturas = 0;
    const signal = {
      get aborted() {
        lecturas += 1;
        return lecturas > 2;
      },
    } as unknown as AbortSignal;

    await expect(
      tools.get('design_bed')!.execute(
        {
          bed: 1,
          mode: 'add',
          placements: [
            { crop_id: 'tomato', x: 0, y: 0 },
            { crop_id: 'basil', x: 1, y: 0 },
          ],
        },
        { signal },
      ),
    ).rejects.toMatchObject({ name: 'AbortError' });

    const cama = useJardinStore.getState().beds[0];
    expect(cama).toHaveLength(1);
    expect(cama?.[0]?.crop_id).toBe('tomato');
  });

  it('una ejecución sin cancelar aplica todo (signal no abortado)', async () => {
    const tools = await instalarModelContextFake();
    const controlador = new AbortController();

    const resultado = (await tools.get('design_bed')!.execute(
      {
        bed: 1,
        mode: 'add',
        placements: [
          { crop_id: 'tomato', x: 0, y: 0 },
          { crop_id: 'basil', x: 1, y: 0 },
        ],
      },
      { signal: controlador.signal },
    )) as { applied: string[] };

    expect(resultado.applied).toHaveLength(2);
    expect(useJardinStore.getState().beds[0]).toHaveLength(2);
  });
});

describe('tool complete_task', () => {
  it('marca una tarea pendiente como completada y la registra en el log', async () => {
    const tools = await instalarModelContextFake();
    await tools.get('log_task')!.execute({ type: 'water', crop_id: 'tomato' });
    const tarea = useJardinStore.getState().tasks[0]!;

    const resultado = (await tools.get('complete_task')!.execute({
      task_id: tarea.id,
    })) as { completed: boolean; pendingTaskCount: number };

    expect(resultado.completed).toBe(true);
    expect(resultado.pendingTaskCount).toBe(0);
    expect(useJardinStore.getState().tasks[0]?.done).toBe(true);
    const entrada = useJardinStore
      .getState()
      .log.find((e) => e.tool === 'complete_task' && e.actor === 'agent');
    expect(entrada).toBeDefined();
  });

  it('devuelve error estructurado con task_id desconocido', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools
      .get('complete_task')!
      .execute({ task_id: 'nope' })) as { error?: string };

    expect(resultado.error).toContain('Unknown task_id');
  });

  it('la segunda vez devuelve completed:false en vez de fallar', async () => {
    const tools = await instalarModelContextFake();
    await tools.get('log_task')!.execute({ type: 'water' });
    const tarea = useJardinStore.getState().tasks[0]!;

    await tools.get('complete_task')!.execute({ task_id: tarea.id });
    const segunda = (await tools.get('complete_task')!.execute({
      task_id: tarea.id,
    })) as { completed: boolean; reason?: string };

    expect(segunda.completed).toBe(false);
    expect(segunda.reason).toContain('already done');
  });
});

describe('tool update_garden_settings', () => {
  it('cambia nombre y horas de sol a la vez', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools
      .get('update_garden_settings')!
      .execute({ name: '  Huerto de prueba  ', sun_hours: 4 })) as {
      updated: string[];
      gardenName: string;
      sunHours: number;
    };

    expect(resultado.updated).toEqual(['name', 'sun_hours']);
    expect(resultado.gardenName).toBe('Huerto de prueba');
    expect(resultado.sunHours).toBe(4);
    expect(useJardinStore.getState().sunHours).toBe(4);
  });

  it('rechaza sun_hours fuera de rango', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools
      .get('update_garden_settings')!
      .execute({ sun_hours: 99 })) as { error?: string };

    expect(resultado.error).toContain('between 1 and 12');
    expect(useJardinStore.getState().sunHours).toBe(8);
  });

  it('rechaza name que no sea string', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools
      .get('update_garden_settings')!
      .execute({ name: 42 })) as { error?: string };

    expect(resultado.error).toContain('name must be');
  });

  it('exige al menos un campo', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools
      .get('update_garden_settings')!
      .execute({})) as { error?: string };

    expect(resultado.error).toContain('at least one');
  });
});

describe('tool undo_last_change', () => {
  it('deshace la última colocación del agente', async () => {
    const tools = await instalarModelContextFake();
    await tools.get('design_bed')!.execute({
      bed: 1,
      mode: 'add',
      placements: [{ crop_id: 'tomato', x: 0, y: 0 }],
    });

    const resultado = (await tools.get('undo_last_change')!.execute({})) as {
      available: boolean;
      reverted?: { mode: string };
    };

    expect(resultado.available).toBe(true);
    expect(resultado.reverted?.mode).toBe('colocar');
    expect(useJardinStore.getState().beds[0]).toHaveLength(0);
    const entrada = useJardinStore
      .getState()
      .log.find((e) => e.tool === 'undo_last_change' && e.actor === 'agent');
    expect(entrada?.message).toContain('Deshecho');
  });

  it('sin historial devuelve available:false', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('undo_last_change')!.execute({})) as {
      available: boolean;
      hint: string;
    };

    expect(resultado.available).toBe(false);
    expect(resultado.hint).toContain('nothing to undo');
  });
});

describe('tool get_plant_photo', () => {
  it('devuelve available:false cuando no hay foto subida', async () => {
    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('get_plant_photo')!.execute({})) as {
      available: boolean;
      hint: string;
    };

    expect(resultado.available).toBe(false);
    expect(resultado.hint).toContain('No photo uploaded');
  });

  it('devuelve la foto con dataUrl y metadatos', async () => {
    useJardinStore.getState().setFotoActual({
      dataUrl: 'data:image/png;base64,AAA',
      fileName: 'planta.png',
      cropId: 'tomato',
      timestamp: 1700000000000,
    });

    const tools = await instalarModelContextFake();
    const resultado = (await tools.get('get_plant_photo')!.execute({})) as {
      available: boolean;
      fileName: string;
      cropId: string;
      dataUrl: string;
      hint: string;
    };

    expect(resultado.available).toBe(true);
    expect(resultado.fileName).toBe('planta.png');
    expect(resultado.cropId).toBe('tomato');
    expect(resultado.dataUrl).toBe('data:image/png;base64,AAA');
    expect(resultado.hint).toContain('untrusted');
  });

  it('está anotado como lectura con contenido no confiable', async () => {
    const tools = await instalarModelContextFake();
    expect(tools.get('get_plant_photo')?.annotations).toMatchObject({
      readOnlyHint: true,
      untrustedContentHint: true,
    });
  });
});
