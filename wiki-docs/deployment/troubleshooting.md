# Solución de problemas — Errores comunes

## 1. El build falla con errores de TypeScript

**Síntoma**: `pnpm run build` falla con errores de tipos.

**Causa**: El proyecto usa TypeScript estricto con `noUncheckedIndexedAccess` y `exactOptionalPropertyTypes`. Acceder a un array por índice puede devolver `undefined`, y las propiedades opcionales tienen reglas estrictas.

**Solución**:
1. Ejecuta `pnpm run build` en local para ver los errores exactos
2. Usa encadenamiento opcional (`arr?.[index]`) o la aserción de no nulo solo cuando se haya confirmado que el valor existe
3. Comprueba que `exactOptionalPropertyTypes` no esté causando problemas con las props opcionales

**Verificación**: `pnpm run build` finaliza sin errores.

## 2. Las pruebas fallan con "React.act is not a function"

**Síntoma**: Las pruebas fallan con el error `React.act is not a function`.

**Causa**: React 19 cambió la API `act()`. `vitest.config.ts` fuerza `process.env.NODE_ENV` a `"development"` para usar las builds de desarrollo de React, que incluyen `act()`.

**Solución**:
1. Comprueba que `vitest.config.ts` tenga `'process.env.NODE_ENV': '"development"'` en `define`
2. Comprueba que `react`, `react-dom` y `react-dom/test-utils` estén en `server.deps.inline`

**Verificación**: `pnpm test` ejecuta los 135 tests sin errores.

## 3. WebMCP no se detecta en el navegador

**Síntoma**: La insignia muestra "WebMCP not detected" y las tools no están disponibles.

**Causa**: WebMCP requiere Chrome 149+ con el flag `chrome://flags/#enable-webmcp-testing` habilitado, o la aplicación de escritorio de ChatGPT con GPT-5.6 Sol/Terra.

**Solución**:
1. **Chrome 149+**: Ve a `chrome://flags/#enable-webmcp-testing`, actívalo y reinicia Chrome
2. Instala la extensión oficial de WebMCP desde la Chrome Web Store
3. **ChatGPT de escritorio**: Abre la URL de PatchWork en el navegador integrado
4. Comprueba en DevTools: `await document.modelContext.getTools()` debe devolver 10 tools

**Verificación**: La insignia muestra "WebMCP ready" y `document.modelContext.getTools()` devuelve 10 tools.

## 4. El estado del huerto se pierde al recargar

**Síntoma**: El huerto se restablece a su estado inicial al recargar la página.

**Causa**: Puede que localStorage esté lleno, esté deshabilitado o que la clave `patchwork-jardin-v1` esté corrupta.

**Solución**:
1. Comprueba que localStorage no esté lleno: DevTools → Application → Local Storage
2. Comprueba que la clave `patchwork-jardin-v1` exista y contenga JSON válido
3. Si está corrupta, elimínala y recarga (el store recreará el estado inicial)

**Verificación**: Planta un cultivo, recarga la página y comprueba que sigue plantado.

## 5. No aparecen los avisos de antagonistas

**Síntoma**: Cultivos antagonistas se plantan juntos sin avisos.

**Causa**: El array `antagonists` del cultivo no incluye al otro cultivo, o la relación es unidireccional en los datos.

**Solución**:
1. Comprueba en `src/datos/cultivos.ts` que ambos cultivos se listen mutuamente en `antagonists`
2. Ejecuta `pnpm test` — la prueba `datos.test.ts` verifica que todas las referencias de compañeros/antagonistas sean recíprocas

**Verificación**: Plantar tomate junto a patata genera un aviso de tipo `antagonist`.

## 6. ESLint falla con errores de comprobación de tipos

**Síntoma**: `pnpm run lint` falla con errores de `typescript-eslint`.

**Causa**: El proyecto usa `recommendedTypeChecked` y `stylisticTypeChecked` de typescript-eslint, que requieren información de tipos. Si `tsconfig.json` no está configurado correctamente, ESLint no puede analizar los tipos.

**Solución**:
1. Comprueba que `tsconfig.json` incluya el archivo problemático en `include`
2. Ejecuta `pnpm run lint:fix` para corregir automáticamente lo que sea posible
3. Comprueba que `parserOptions.projectService` esté configurado en `eslint.config.js`

**Verificación**: `pnpm run lint` finaliza sin errores.

## 7. El despliegue en Netlify falla por tiempo de espera

**Síntoma**: El despliegue falla con un timeout durante el build.

**Causa**: `pnpm run deploy:netlify` ejecuta auditoría + lint + formato + pruebas + build de forma secuencial. Si las pruebas o el lint tardan demasiado, el build puede superar el tiempo de espera de Netlify.

**Solución**:
1. Usa `bash scripts/deploy-netlify.sh` directamente (sin comprobaciones previas)
2. Ejecuta las comprobaciones en local antes de desplegar
3. Comprueba que `pnpm install` no esté descargando dependencias nuevas en Netlify (usa el lockfile)

**Verificación**: El despliegue finaliza y el sitio es accesible en la URL de Netlify.

## 8. Los estilos no se aplican después de los cambios

**Síntoma**: Los cambios en el CSS no se reflejan en el navegador.

**Causa**: El caché agresivo de Netlify para los recursos (`max-age=31536000, immutable`) puede estar sirviendo una versión anterior. Vite genera nuevos hashes en cada build, pero si el HTML está cacheado, puede apuntar a recursos antiguos.

**Solución**:
1. Recarga forzada: `Ctrl+Shift+R` (Windows/Linux) o `Cmd+Shift+R` (Mac)
2. Comprueba que el HTML tenga `Cache-Control: public, max-age=0, must-revalidate`
3. Si persiste, vacía la caché del navegador para el sitio

**Verificación**: Los estilos nuevos se aplican tras una recarga forzada.

## Referencias

- [Despliegue](./platform.md)
- [Pruebas](../development/testing.md)
- [Linting](../development/linting.md)
