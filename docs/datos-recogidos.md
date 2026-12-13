# Datos que recoge el sitio (insumo para la política de privacidad)

Estado a diciembre de 2026. Este documento describe lo que el **código** del sitio envía a cada
proveedor y cómo está configurado. No reemplaza la política de privacidad ni la revisión del abogado.
Lo marcado como **[verificar]** depende del proveedor o del plan contratado y hay que confirmarlo en
su documentación o en el panel antes de publicar la política.

Ninguno de los tres usa cookies ni almacenamiento local del navegador para estas funciones,
así que el sitio no necesita un banner de cookies por su causa.

---

## 1. Cloudflare Pages (hosting)

Aplica siempre, a cualquier visita, aunque la analítica y el monitoreo estén apagados.

| | |
|---|---|
| Responsable del tratamiento | Cloudflare, Inc. (encargado: aloja y entrega el sitio) |
| Qué recibe | Dirección IP, URL solicitada, User-Agent, fecha y hora de cada petición |
| Para qué | Entregar el sitio y protegerlo de abusos y ataques |
| Dónde | Red global de Cloudflare; la empresa está en EE. UU. → **transferencia internacional** |
| Conservación | **[verificar]** registros según los términos de Cloudflare |

## 2. Cloudflare Web Analytics (analítica)

**Estado:** **activa** desde diciembre de 2026, con el token configurado en `src/app/site.config.ts`.
Solo se carga cuando el sitio se sirve desde `SITE_ORIGIN`; desde el CI, Lighthouse, localhost o vistas previas no se envía nada.

| | |
|---|---|
| Responsable del tratamiento | Cloudflare, Inc. |
| Cómo se carga | Script `static.cloudflareinsights.com/beacon.min.js`, con `defer` y modo SPA (cuenta también el cambio de idioma sin recarga) |
| Qué recoge | Página visitada (ruta), página de procedencia (referrer), navegador, sistema operativo y tipo de dispositivo (derivados del User-Agent), país (derivado de la IP), tiempos de carga y métricas Core Web Vitals |
| Qué **no** recoge | Cookies, almacenamiento local, huella digital del navegador. Según Cloudflare, la IP se usa para derivar el país y no se guarda **[verificar]** |
| Para qué | Saber qué páginas se visitan, desde dónde llegan las visitas y cómo rinde el sitio |
| Dónde | Cloudflare, EE. UU. → **transferencia internacional** |
| Conservación | **[verificar]** en la documentación de Web Analytics |

## 3. Sentry (monitoreo de errores)

**Estado:** **activo** desde diciembre de 2026. La organización está en la región **UE**, y en el panel están activados "no guardar IP" y los scrubbers.
Solo se activa en `SITE_ORIGIN` y se descarga cuando el navegador queda libre después de cargar la página.

Configuración del SDK (`src/app/observability/errorMonitoring.ts`):

- **Solo errores.** No hay trazas de rendimiento, Session Replay, perfiles, sesiones (la integración `BrowserSession` está desactivada) ni logs (`enableLogs` no se activa).
- **Errores de React 19.** `createRoot`/`hydrateRoot` reciben `onUncaughtError`, `onCaughtError` y `onRecoverableError` (`src/app/observability/index.ts`). Cada error llega a Sentry con la **pila de componentes**: solo los nombres de los componentes de React, sin datos.
- **`dataCollection` mínima:**
  - `userInfo: false`, que además evita que Sentry deduzca la IP del visitante.
  - Sin cookies.
  - Sin cuerpos de petición.
  - Sin parámetros de URL.
  - De las cabeceras, solo `User-Agent`.
- **Limpieza adicional antes de enviar** (`src/app/observability/scrub.ts`, con tests):
  - Se borra el usuario.
  - Se quitan las cookies, la query, el cuerpo y todas las cabeceras salvo `User-Agent`.
  - A las URLs se les quita la query y el fragmento.
  - Se descartan las migas de pan de consola y de escritura en campos (`ui.input`).

| | |
|---|---|
| Responsable del tratamiento | Functional Software, Inc. (Sentry) |
| Qué recoge | Tipo y mensaje del error, traza de pila (archivos y líneas del JavaScript del sitio), pila de componentes de React, URL de la página sin query ni fragmento, navegador y sistema operativo (User-Agent), versión del sitio (commit), migas de pan: navegación entre páginas, clics (selector CSS del elemento, sin el texto escrito) y peticiones de red (URL sin query y código de estado) |
| Qué **no** recoge | Texto escrito en formularios, cookies, datos del usuario, cuerpos de petición |
| IP | El servidor de Sentry la recibe al llegar el envío. Hay que activar **Settings → Security & Privacy → "Prevent Storing of IP Addresses"** en el proyecto para que no la guarde |
| Para qué | Detectar y corregir fallos del sitio |
| Dónde | Región **UE** (Alemania, `ingest.de.sentry.io`). Hay **transferencia internacional** desde Colombia |
| Conservación | **[verificar]** según el plan (el plan gratuito suele conservar los eventos 30 días) |

### Ajustes recomendados en el panel de Sentry al crear el proyecto

1. Región de datos: **UE**, si se prefiere ese marco para la transferencia internacional.
2. Settings → Security & Privacy:
   - "Prevent Storing of IP Addresses": **activado**.
   - "Data Scrubber" y "Use Default Scrubbers": **activados**.
3. Ninguna integración de Session Replay ni de rendimiento: el código no las carga.

---

## Pendiente para la política de privacidad (paso 3)

- El **formulario de contacto** (Resend, Turnstile, KV) añadirá sus propios datos: nombre, correo,
  mensaje, IP para el límite de envíos y la verificación de Turnstile. Se documentarán aquí cuando
  se implemente.
- Confirmar los puntos **[verificar]** con la documentación vigente de cada proveedor.
