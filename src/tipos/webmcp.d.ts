/**
 * Declaraciones ambientales mínimas de la API WebMCP (draft W3C WebML CG).
 * La API real la expone el navegador/agente: https://webmachinelearning.github.io/webmcp/
 * Spec: CG Draft del 20 de octubre de 2026 (§4.2 ModelContext, §4.3 Events).
 */

interface WebmcpAnnotations {
  readOnlyHint?: boolean;
  untrustedContentHint?: boolean;
  consequentialHint?: boolean;
  debugging?: boolean;
}

interface WebmcpTool {
  name: string;
  title?: string;
  description: string;
  inputSchema?: Record<string, unknown>;
  execute: (
    input: Record<string, unknown>,
    options: { signal: AbortSignal },
  ) => Promise<unknown>;
  annotations?: WebmcpAnnotations;
}

interface WebmcpRegisteredTool {
  name: string;
  title?: string;
  description: string;
  inputSchema?: Record<string, unknown>;
  annotations?: WebmcpAnnotations;
}

interface WebmcpRegisterToolOptions {
  /** El registro se anula automáticamente al abortar (spec §4.2.3). */
  signal?: AbortSignal;
  /** Orígenes a los que se expone el tool (spec §4.2.3). */
  exposedTo?: string[];
}

interface WebmcpExecuteToolOptions {
  /** Cancela la ejecución en curso; el spec emite `toolcancel` (§4.2.5). */
  signal?: AbortSignal;
}

/** Evento `toolactivated` / `toolcancel` con el nombre del tool (spec §4.3.1/§4.3.2). */
interface WebmcpToolEvent extends Event {
  readonly toolName: string;
}

interface WebmcpModelContext extends EventTarget {
  registerTool(
    tool: WebmcpTool,
    options?: WebmcpRegisterToolOptions,
  ): Promise<void>;
  getTools(): Promise<WebmcpRegisteredTool[]>;
  executeTool(
    tool: WebmcpRegisteredTool,
    inputObject?: Record<string, unknown>,
    options?: WebmcpExecuteToolOptions,
  ): Promise<string>;
  /** Se dispara cuando cambia el mapa de tools registrado (spec §4.3). */
  ontoolchange: ((this: WebmcpModelContext, ev: Event) => unknown) | null;
  /** Se dispara al empezar la ejecución de un tool (spec §4.3.1). */
  ontoolactivated:
    | ((this: WebmcpModelContext, ev: WebmcpToolEvent) => unknown)
    | null;
  /** Se dispara cuando se cancela una ejecución (spec §4.3.2). */
  ontoolcancel:
    | ((this: WebmcpModelContext, ev: WebmcpToolEvent) => unknown)
    | null;
}

interface Document {
  readonly modelContext?: WebmcpModelContext;
}
