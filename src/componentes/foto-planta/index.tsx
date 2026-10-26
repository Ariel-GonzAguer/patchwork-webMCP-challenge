import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useJardinStore } from '../../store/jardin';
import { webmcpDisponible } from '../../webmcp/registrarTools';

const LIMITE_BYTES = 2 * 1024 * 1024;

/**
 * Subida de foto de planta: se guarda solo en memoria (nunca en
 * localStorage) y el agente con visión la inspecciona vía la tool
 * `get_plant_photo` o viendo la página.
 */
export default function FotoPlanta({ cropId }: { cropId: string | null }) {
  const foto = useJardinStore((estado) => estado.fotoActual);
  const setFotoActual = useJardinStore((estado) => estado.setFotoActual);
  const [error, setError] = useState<string | null>(null);

  function manejarArchivo(evento: ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0];
    evento.target.value = '';
    if (!archivo) return;

    if (!archivo.type.startsWith('image/')) {
      setError('Elige un archivo de imagen.');
      return;
    }
    if (archivo.size > LIMITE_BYTES) {
      setError('Imagen demasiado grande — el límite es 2 MB.');
      return;
    }

    setError(null);
    const lector = new FileReader();
    lector.onload = () => {
      if (typeof lector.result !== 'string') {
        setError('No se pudo leer ese archivo, prueba con otro.');
        return;
      }
      setFotoActual({
        dataUrl: lector.result,
        fileName: archivo.name,
        cropId,
        timestamp: Date.now(),
      });
    };
    lector.onerror = () =>
      setError('No se pudo leer ese archivo, prueba con otro.');
    lector.readAsDataURL(archivo);
  }

  return (
    <section
      className="tarjeta subida-foto"
      aria-label="Revisión de foto de planta"
    >
      <h2>Revisión de foto</h2>
      <p>
        Sube una foto de tu planta. Cuando abras PatchWork en ChatGPT, el agente
        podrá inspeccionarla y reportar su estado de salud general y cualquier
        problema visible.
      </p>

      <label htmlFor="foto-planta" className="etiqueta-control">
        Foto de la planta (máx. 2 MB)
      </label>
      <input
        id="foto-planta"
        type="file"
        accept="image/*"
        onChange={manejarArchivo}
      />

      {error ? (
        <p className="error-foto" role="alert">
          {error}
        </p>
      ) : null}

      {foto ? (
        <div className="preview-foto">
          <img
            src={foto.dataUrl}
            alt={`Foto de planta subida: ${foto.fileName}`}
          />
          <div>
            <p className="nombre-foto">{foto.fileName}</p>
            <button type="button" onClick={() => setFotoActual(null)}>
              Quitar foto
            </button>
          </div>
        </div>
      ) : null}

      {webmcpDisponible() ? (
        <p className="nota-foto">
          El agente puede leerla con la tool <code>get_plant_photo</code> —
          prueba: “Inspecciona la foto de planta que subí y dime si está sana.”
        </p>
      ) : null}
    </section>
  );
}
