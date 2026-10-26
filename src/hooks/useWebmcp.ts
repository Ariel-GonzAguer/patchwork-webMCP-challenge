import { useEffect } from 'react';
import { useJardinStore } from '../store/jardin';
import {
  desregistrarToolsWebmcp,
  registrarToolsWebmcp,
  webmcpDisponible,
} from '../webmcp/registrarTools';

/**
 * Registra los tools WebMCP una sola vez al montar la app y escucha los
 * eventos del spec (§4.3) para que la UI reaccione en vivo:
 * - `toolactivated`: el agente empezó a ejecutar un tool → indicador visible.
 * - `toolcancel`: la ejecución se canceló → se limpia y se registra en el log.
 * Al desmontar se aborta el signal de registro (§4.2.3), que desregistra
 * todos los tools — así StrictMode no duplica registros.
 * Sin WebMCP disponible no hace nada (progressive enhancement).
 */
export function useWebmcp() {
  useEffect(() => {
    if (!webmcpDisponible()) return;
    const modelContext = document.modelContext;
    if (!modelContext) return;

    // Un registro duplicado rechaza la promise según el spec; la app no
    // debe romperse por eso (progressive enhancement).
    void registrarToolsWebmcp().catch(() => undefined);

    modelContext.ontoolactivated = (evento) => {
      useJardinStore.getState().setAgenteActivo(evento.toolName);
    };

    modelContext.ontoolcancel = (evento) => {
      const store = useJardinStore.getState();
      store.setAgenteActivo(null);
      store.registrarLog({
        actor: 'agent',
        tool: evento.toolName,
        message: 'Ejecución del tool cancelada antes de completarse.',
        warningCount: 0,
      });
    };

    return () => {
      modelContext.ontoolactivated = null;
      modelContext.ontoolcancel = null;
      desregistrarToolsWebmcp();
    };
  }, []);
}
