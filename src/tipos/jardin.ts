import type { Colocacion, TipoTarea } from './dominio';

export const ANCHO_GRID = 4;
export const ALTO_GRID = 6;
export const NUMERO_CAMAS = 2;

export interface TareaJardin {
  id: string;
  type: TipoTarea;
  cropId: string | null;
  note: string | null;
  /** Día relativo al "día 0" del huerto en el que la tarea vence. */
  dueDay: number;
  done: boolean;
}

export interface EntradaLog {
  id: string;
  /** 'agent' | 'human' — quién provocó el cambio. */
  actor: 'agent' | 'human';
  tool: string | null;
  message: string;
  timestamp: number;
  warningCount: number;
}

/** Foto subida por el humano para que el agente con visión la inspeccione. */
export interface FotoPlanta {
  /** Data URL (base64) de la imagen; solo vive en memoria, nunca en localStorage. */
  dataUrl: string;
  fileName: string;
  /** Cultivo seleccionado al subirla, si lo había. */
  cropId: string | null;
  timestamp: number;
}

/** Entrada de historial de diseño para poder deshacer (transitorio). */
export interface CambioHistorial {
  tipo: 'colocar' | 'retirar';
  cama: number;
  colocacion: Colocacion;
}

/** Máximo de cambios de diseño guardados para deshacer. */
export const LIMITE_HISTORIAL = 10;

export interface EstadoJardin {
  gardenName: string;
  sunHours: number;
  /** Día 0 del huerto (epoch ms). */
  startDate: number;
  /** Colocaciones por cama (índice del array = número de cama). */
  beds: Colocacion[][];
  tasks: TareaJardin[];
  log: EntradaLog[];
  /** Tool que el agente está ejecutando ahora mismo (transitorio, no se persiste). */
  agenteActivo: string | null;
  /** Última foto subida para diagnóstico (transitoria, no se persiste). */
  fotoActual: FotoPlanta | null;
  /** Historial de cambios de diseño para deshacer (transitorio, no se persiste). */
  historial: CambioHistorial[];
}

export interface AccionesJardin {
  setGardenName: (nombre: string) => void;
  setSunHours: (horas: number) => void;
  colocar: (
    cama: number,
    colocacion: Colocacion,
    actor: 'agent' | 'human',
    tool: string | null,
    warnings: number,
    resumen: string,
  ) => void;
  retirar: (
    cama: number,
    x: number,
    y: number,
    actor: 'agent' | 'human',
    tool: string | null,
    warnings: number,
    resumen: string,
  ) => void;
  completarTarea: (id: string) => void;
  registrarTarea: (
    tarea: Omit<TareaJardin, 'id' | 'done'>,
    actor: 'agent' | 'human',
    tool: string | null,
  ) => void;
  registrarLog: (entrada: Omit<EntradaLog, 'id' | 'timestamp'>) => void;
  /** Marca/desmarca el tool en ejecución del agente (evento toolactivated/toolcancel). */
  setAgenteActivo: (tool: string | null) => void;
  /** Guarda/limpia la foto de planta (no se persiste: pesa demasiado para localStorage). */
  setFotoActual: (foto: FotoPlanta | null) => void;
  /** Revierte el último cambio de diseño; devuelve qué se deshizo o null. */
  deshacerUltimo: () => CambioHistorial | null;
  reiniciarJardin: () => void;
}
