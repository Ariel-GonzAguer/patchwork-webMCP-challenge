# Patrones de diseño de componentes

## Convenciones de nombres

- **Archivos**: nombres en español con kebab-case (`detalle-cultivo/`, `registro-actividad/`)
- **Componentes**: PascalCase en inglés en el código (`DetalleCultivo`, `RegistroActividad`)
- **Clases CSS**: nombres en español (`.celda`, `.camas`, `.aviso`, `.chip`, `.tarea`)
- **Interfaces de props**: tipadas en línea o como alias de tipo en el mismo archivo del componente

## Estructura de archivos de cada componente

Cada componente vive en su propio directorio con un `index.tsx`:

```
componentes/
  detalle-cultivo/
    index.tsx
  encabezado/
    index.tsx
  indicador-webmcp/
    index.tsx
  marco/
    index.tsx
  registro-actividad/
    index.tsx
  scroll-al-inicio/
    index.tsx
```

Las páginas siguen el mismo patrón pero incluyen su propio archivo CSS:

```
paginas/
  jardin/
    index.tsx
    jardin.css
  calendario/
    index.tsx
    calendario.css
  diagnostico/
    index.tsx
    diagnostico.css
  aprender/
    index.tsx
    aprender.css
```

## Patrón: estructura general (`Marco`)

Todas las páginas usan `<Marco>` como contenedor de diseño:

```tsx
export function Jardin() {
  return (
    <Marco>
      {/* page content */}
    </Marco>
  );
}
```

`Marco` renderiza `<Encabezado>` arriba y `<main className="contenido">` con los hijos.

## Patrón: consumo del store con selectores

Los componentes que necesitan estado usan `useJardinStore` con selectores específicos para minimizar los re-renderizados:

```tsx
// In RegistroActividad
const log = useJardinStore((state) => state.log);

// In Jardin (multiple slices)
const beds = useJardinStore((state) => state.beds);
const sunHours = useJardinStore((state) => state.sunHours);
const colocar = useJardinStore((state) => state.colocar);
```

## Patrón: validar antes de mutar

El componente `Jardin` valida con `MotorReglas` antes de mutar el store:

```tsx
const motor = new MotorReglas();

function manejarClicCelda(cama: number, x: number, y: number) {
  const existente = beds[cama]?.find((c) => c.x === x && c.y === y);
  if (existente) {
    retirar(cama, x, y, 'human', null, [], `Removed ${existente.crop_id}`);
    return;
  }
  const nueva: Colocacion = { crop_id: cultivoSeleccionado, x, y };
  const warnings = motor.validarColocacion(beds[cama] ?? [], nueva, sunHours, ANCHO_GRID, ALTO_GRID);
  const errores = warnings.filter((w) => w.type === 'bounds' || w.type === 'unknown_crop');
  if (errores.length > 0) return;
  colocar(cama, nueva, 'human', null, warnings, `Planted ${cultivoSeleccionado}`);
}
```

## Patrón: renderizado accesible de la cuadrícula

La cuadrícula del huerto usa elementos `<button>` con un `aria-label` descriptivo para cada celda:

```tsx
<button
  key={`${x}-${y}`}
  className={`celda ${ocupado ? 'ocupada' : 'vacia'}`}
  aria-label={ocupado ? `${cultivo.name} at bed ${cama + 1}, row ${y + 1}, col ${x + 1}` : `Empty cell bed ${cama + 1}, row ${y + 1}, col ${x + 1}`}
  onClick={() => manejarClicCelda(cama, x, y)}
>
  {ocupado ? cultivo.emoji : ''}
</button>
```

## Patrón: detección de capacidades (mejora progresiva)

WebMCP es opcional. El hook `useWebmcp` y el componente `IndicadorWebmcp` detectan la disponibilidad:

```tsx
// In useWebmcp.ts
useEffect(() => {
  registrarToolsWebmcp(); // no-op if WebMCP is not available
}, []);

// In indicador-webmcp/index.tsx
const disponible = typeof document !== 'undefined'
  && typeof document.modelContext?.registerTool === 'function';
```

## Patrón: chips conmutables para los síntomas

La página de diagnóstico usa botones con `aria-pressed` para los síntomas seleccionables:

```tsx
<button
  className={`chip ${activos.has(sintoma) ? 'activo' : ''}`}
  aria-pressed={activos.has(sintoma)}
  onClick={() => alternarSintoma(sintoma)}
>
  {sintoma.replace(/_/g, ' ')}
</button>
```

## Accesibilidad

- Todas las celdas de la cuadrícula tienen un `aria-label` descriptivo
- Los chips de síntomas usan `aria-pressed` para indicar su estado
- Los avisos se renderizan con `role="alert"`
- El contraste de color sigue la paleta inspirada en la naturaleza con variables CSS semánticas
- `:focus-visible` con contorno verde de 3px para la navegación con teclado
- `accent-color` en las casillas de verificación para mantener la coherencia del tema

## Sistema de temas

El tema se aplica automáticamente mediante `prefers-color-scheme: dark`. No hay un conmutador manual. Las 16 variables CSS definidas en `:root` se redefinen en la media query para el modo oscuro.

Variables clave:

| Variable | Claro | Oscuro | Uso |
|----------|-------|------|-----|
| `--fondo` | `#f4f1e8` | `#161b14` | Fondo de la página |
| `--superficie` | `#ffffff` | `#1f271c` | Fondo de las tarjetas |
| `--texto` | `#23301f` | `#e6ecd9` | Texto principal |
| `--acento` | `#2e7d32` | `#81c784` | Acento principal (verde) |
| `--tierra` | `#8d6e63` | `#b08d7e` | Tono tierra (actor humano) |
| `--advertencia` | `#9a6700` | `#e2b93b` | Texto de aviso |
| `--peligro` | `#b3261e` | `#ef9a9a` | Texto de peligro |

## Responsive

Un único punto de ruptura en `900px` (desktop-first, max-width):

- `jardin.css`: `grid-template-columns: 1fr 320px` → `1fr`
- `diagnostico.css`: `grid-template-columns: 1fr 300px` → `1fr`
- `aprender.css`: `auto-fit, minmax(280px, 1fr)` para las tarjetas de las tools
- Contenedor máximo: `max-width: 1200px` con `margin: 0 auto`

## Referencias

- [Inventario de componentes](./overview.md)
- [Arquitectura](../architecture/overview.md)
- [Pruebas de la UI](../development/testing.md)
- Archivos fuente: `src/componentes/`, `src/paginas/`, `src/estilos/global.css`
