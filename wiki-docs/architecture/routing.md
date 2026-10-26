# Enrutamiento en PatchWork

PatchWork usa `@arielgonzaguer/michi-router` v3.3.2 como enrutador SPA ligero. No hay enrutamiento del lado del servidor: toda la navegación ocurre en el cliente.

## Configuración

El enrutador está configurado en `src/App.tsx` mediante `<RouterProvider>`:

```tsx
<RouterProvider
  notFound={<h1>404 — Page not found</h1>}
>
  <Route path="/" element={<Jardin />} />
  <Route path="/calendario" element={<Calendario />} />
  <Route path="/diagnostico" element={<Diagnostico />} />
  <Route path="/aprender" element={<Aprender />} />
</RouterProvider>
```

## Tabla de rutas

| Ruta | Componente | Propósito |
|------|-----------|-----------|
| `/` | `<Jardin />` | Planificador interactivo del huerto con cuadrículas de 4x6 |
| `/calendario` | `<Calendario />` | Lista de tareas de cuidado con casillas de verificación |
| `/diagnostico` | `<Diagnostico />` | Diagnóstico de problemas por síntomas, con página de subida de foto de la planta |
| `/aprender` | `<Aprender />` | Documentación de las 10 herramientas WebMCP |
| *(cualquier otra)* | `<h1>404</h1>` | Página no encontrada |

## Navegación

El componente `<Encabezado>` (`src/componentes/encabezado/index.tsx`) renderiza los 4 enlaces de navegación de la UI (en español: Huerto, Calendario, Diagnóstico y Aprender) usando `<Link>` de michi-router:

```tsx
<Link to="/">Garden</Link>
<Link to="/calendario">Calendar</Link>
<Link to="/diagnostico">Diagnose</Link>
<Link to="/aprender">Learn</Link>
```

## Desplazamiento al inicio

El componente `<ScrollAlInicio>` (`src/componentes/scroll-al-inicio/index.tsx`) usa `useLocation()` de michi-router para detectar los cambios de ruta y ejecutar `window.scrollTo(0, 0)`. Esto garantiza que cada navegación comience desde la parte superior de la página.

```tsx
const { pathname } = useLocation();
useEffect(() => {
  window.scrollTo(0, 0);
}, [pathname]);
```

## Redirección SPA en Netlify

Para que las rutas funcionen al recargar la página en Netlify, `netlify.toml` incluye una redirección SPA:

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

Esto hace que Netlify sirva `index.html` para cualquier ruta que no coincida con un archivo estático, permitiendo que el enrutador del lado del cliente gestione la ruta.

## Referencias

- [Descripción general de la arquitectura](./overview.md)
- [Componentes](../components/overview.md)
- [Despliegue en Netlify](../deployment/platform.md)
- Archivo fuente: `src/App.tsx`
