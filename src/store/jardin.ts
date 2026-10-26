import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AccionesJardin, EstadoJardin } from '../tipos/jardin';
import { LIMITE_HISTORIAL, NUMERO_CAMAS } from '../tipos/jardin';

const CLAVE_ALMACEN = 'patchwork-jardin-v1';

const VERSION_ACTUAL = 1;

export function migrarEstado(
  estadoPersistido: unknown,
  version: number,
): EstadoJardin {
  let estado = estadoPersistido as Partial<EstadoJardin>;

  if (version < 1) {
    estado = {
      ...estadoInicial(),
      ...estado,
      beds: estado.beds ?? estadoInicial().beds,
      tasks: estado.tasks ?? estadoInicial().tasks,
      log: estado.log ?? estadoInicial().log,
    };
  }

  // Agregar futuras migraciones acá:
  // if (version < 2) { ... }
  // o modificar la implementación para capturar cambios de versión mayores en un solo bloque.

  return estado as EstadoJardin;
}

function estadoInicial(): EstadoJardin {
  return {
    gardenName: 'Mi huerto PatchWork',
    sunHours: 8,
    startDate: Date.now(),
    beds: Array.from({ length: NUMERO_CAMAS }, () => []),
    tasks: [],
    log: [],
    agenteActivo: null,
    fotoActual: null,
    historial: [],
  };
}

function generarId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useJardinStore = create<EstadoJardin & AccionesJardin>()(
  persist(
    (set, get) => ({
      ...estadoInicial(),

      setGardenName: (nombre) => set({ gardenName: nombre }),

      setSunHours: (horas) => set({ sunHours: horas }),

      colocar: (cama, colocacion, actor, tool, warnings, resumen) => {
        set((estado) => {
          const beds = estado.beds.map((camaActual, indice) =>
            indice === cama ? [...camaActual, colocacion] : camaActual,
          );
          const entrada = {
            id: generarId(),
            actor,
            tool,
            message: resumen,
            warningCount: warnings,
            timestamp: Date.now(),
          };
          return {
            beds,
            log: [...estado.log, entrada],
            historial: [
              ...estado.historial,
              { tipo: 'colocar' as const, cama, colocacion },
            ].slice(-LIMITE_HISTORIAL),
          };
        });
      },

      retirar: (cama, x, y, actor, tool, warnings, resumen) => {
        set((estado) => {
          const retirada = estado.beds[cama]?.find(
            (c) => c.x === x && c.y === y,
          ) ?? {
            crop_id: '',
            x,
            y,
          };
          const beds = estado.beds.map((camaActual, indice) =>
            indice === cama
              ? camaActual.filter((c) => !(c.x === x && c.y === y))
              : camaActual,
          );
          const entrada = {
            id: generarId(),
            actor,
            tool,
            message: resumen,
            warningCount: warnings,
            timestamp: Date.now(),
          };
          return {
            beds,
            log: [...estado.log, entrada],
            historial: [
              ...estado.historial,
              { tipo: 'retirar' as const, cama, colocacion: retirada },
            ].slice(-LIMITE_HISTORIAL),
          };
        });
      },

      completarTarea: (id) => {
        set((estado) => ({
          tasks: estado.tasks.map((tarea) =>
            tarea.id === id ? { ...tarea, done: true } : tarea,
          ),
        }));
      },

      registrarTarea: (tarea, actor, tool) => {
        set((estado) => {
          const nuevaTarea = { ...tarea, id: generarId(), done: false };
          const entrada = {
            id: generarId(),
            actor,
            tool,
            message: `Tarea registrada: ${tarea.type}${tarea.cropId ? ` para ${tarea.cropId}` : ''}`,
            warningCount: 0,
            timestamp: Date.now(),
          };
          return {
            tasks: [...estado.tasks, nuevaTarea],
            log: [...estado.log, entrada],
          };
        });
      },

      registrarLog: (entrada) => {
        set((estado) => ({
          log: [
            ...estado.log,
            { ...entrada, id: generarId(), timestamp: Date.now() },
          ],
        }));
      },

      setAgenteActivo: (tool) => {
        set({ agenteActivo: tool });
      },

      setFotoActual: (foto) => {
        set({ fotoActual: foto });
      },

      deshacerUltimo: () => {
        const estado = get();
        const ultimo = estado.historial.at(-1);
        if (!ultimo) return null;

        set({ historial: estado.historial.slice(0, -1) });

        if (ultimo.tipo === 'colocar') {
          // Se colocó: lo retiramos de la celda.
          set((actual) => ({
            beds: actual.beds.map((cama, indice) =>
              indice === ultimo.cama
                ? cama.filter(
                    (c) =>
                      !(
                        c.x === ultimo.colocacion.x &&
                        c.y === ultimo.colocacion.y
                      ),
                  )
                : cama,
            ),
          }));
        } else {
          // Se retiró: devolvemos la colocación original.
          set((actual) => ({
            beds: actual.beds.map((cama, indice) =>
              indice === ultimo.cama ? [...cama, ultimo.colocacion] : cama,
            ),
          }));
        }

        return ultimo;
      },

      reiniciarJardin: () => {
        set(estadoInicial());
      },
    }),
    {
      name: CLAVE_ALMACEN,
      version: VERSION_ACTUAL,
      migrate: migrarEstado,
      // agenteActivo es transitorio: persistirlo dejaría el indicador
      // "agent working" clavado tras recargar la página.
      partialize: (estado) => ({
        gardenName: estado.gardenName,
        sunHours: estado.sunHours,
        startDate: estado.startDate,
        beds: estado.beds,
        tasks: estado.tasks,
        log: estado.log,
      }),
    },
  ),
);

export function seleccionarLog(estado: EstadoJardin) {
  return estado.log;
}
