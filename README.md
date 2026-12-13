# SETUN Nexus · Portafolio

Sitio de SETUN Nexus: software a la medida, con especialidad en ERP, IoT y logística.
React + TypeScript + Vite, en español (`/`) e inglés (`/en`), desplegado en Cloudflare Pages.

## Desarrollo

Requiere Node 26 (ver `.nvmrc`).

```sh
npm ci
npm run dev        # servidor de desarrollo
npm run ci         # lo mismo que verifica GitHub Actions: typecheck, lint, tests, arquitectura y build
```

| Script | Qué hace |
|---|---|
| `npm run typecheck` | `tsc -b` sobre la app, la configuración y los tests |
| `npm run lint` | oxlint |
| `npm run test:unit` | tests de dominio, casos de uso e infraestructura (`src/`) |
| `npm run test:arch` | test de arquitectura: regla de dependencias entre capas y módulos |
| `npm test` | todos los tests |
| `npm run build` | build de producción en `dist/`, prerenderizado (ver abajo) |
| `npm run lighthouse:mobile` / `lighthouse:desktop` | Lighthouse CI sobre `dist/` servido por el emulador de Pages; exige ≥ 90 en las 4 categorías |

Los scripts `test*` lanzan vitest a través de `scripts/vitest.ts`. En Windows, ese lanzador corrige la letra de unidad
en minúscula (`c:\…`), que hace fallar a vitest con *Cannot read properties of undefined (reading 'config')*.

Variables de entorno: copia `.env.example` como `.env.local`.

## Build, prerender y SEO

`npm run build` compila la SPA y luego la **prerenderiza** (`scripts/prerender.ts`, a partir de `src/entry-server.tsx`):

| Archivo | Ruta | Contenido |
|---|---|---|
| `dist/index.html` | `/` | español: `<html lang="es">`, metadatos y HTML de la app ya renderizado |
| `dist/en.html` | `/en` | inglés |
| `dist/sitemap.xml`, `dist/robots.txt` | | generados con el origen del sitio |
| `dist/404.html` | cualquier ruta inexistente | página estática con `noindex`, servida con estado 404 |

El cliente **hidrata** ese HTML. Buscadores y vistas previas al compartir, que no ejecutan JavaScript,
ven el contenido y los metadatos de cada idioma. El build falla si falta el `<h1>`, el título, el hreflang o la 404.

- **Metadatos** (título, descripción, canonical, hreflang y Open Graph): `src/app/seo.ts`.
- **Origen del sitio, correo y redes**: `src/app/site.config.ts`. Al conectar el dominio `setunnexus.com`,
  cambia solo `SITE_ORIGIN`; canonical, hreflang, Open Graph, sitemap y robots se actualizan en el siguiente build.
  El correo del pie está oculto (`CONTACT_EMAIL = null`) hasta que el dominio tenga buzón.
- **Imágenes Open Graph** (`public/og/`): se generan con `node scripts/og-images.ts`, que usa Chrome sin interfaz.
  Hay que volver a ejecutarlo si cambian los textos.
- **Cabeceras de Cloudflare Pages**: `public/_headers` (caché de un año para `/assets/*`).

## Calidad: Lighthouse CI

Tras **Verificar**, el workflow corre Lighthouse en **móvil** y en **escritorio** sobre `/` y `/en`:
mediana de 3 ejecuciones por URL, con un mínimo de 90 en rendimiento, accesibilidad, buenas prácticas y SEO
(ver `lighthouserc.json`). El despliegue exige que pasen los dos. Los informes quedan como artefactos
`lighthouse-mobile` y `lighthouse-desktop` del run.

## Analítica y errores

| | Archivo | Estado |
|---|---|---|
| Cloudflare Web Analytics | `src/app/observability/index.ts` | activo (`WEB_ANALYTICS_TOKEN` en `site.config.ts`) |
| Sentry (solo errores, sin datos personales, región UE) | `src/app/observability/errorMonitoring.ts` | activo (`SENTRY_DSN` en `site.config.ts`); recibe también los errores de React 19 con su pila de componentes |

Ambos solo funcionan en `SITE_ORIGIN`; el CI, Lighthouse y el desarrollo local no envían datos.
Sentry se descarga en diferido, en un chunk aparte. Qué datos recoge cada uno y qué ajustes del panel
hacen falta: [`docs/datos-recogidos.md`](docs/datos-recogidos.md).

## Arquitectura

Cada módulo (`contact`, `portfolio`, `telemetry`, `shared`) tiene las capas `domain`, `application`,
`infrastructure` y `presentation`. Las dependencias apuntan hacia adentro y un módulo no importa a otro;
solo `src/app` (composition root) conoce las implementaciones concretas. `tests/architecture.test.ts`
lo hace cumplir.

## Integración continua y despliegue

| | |
|---|---|
| Repositorio | [AlexAcevedo447/setun-nexus-web](https://github.com/AlexAcevedo447/setun-nexus-web) |
| Hosting | Cloudflare Pages · proyecto `setun-nexus` (Direct Upload, sin integración Git) |
| Producción | https://setun-nexus.pages.dev |
| Workflow | [`.github/workflows/ci.yml`](.github/workflows/ci.yml) |

- **Pull request:** typecheck → lint → tests unitarios → test de arquitectura → build. No despliega.
- **Push a `main`** (es decir, al fusionar un PR): la misma verificación y, **solo si pasa**, el job
  *Desplegar a Cloudflare Pages* publica el mismo `dist/` que se verificó.

Como el proyecto de Pages no está conectado a GitHub, este workflow es el único camino a producción.

## Cómo trabajar ahora que `main` está protegida

El ruleset **proteger-main** de GitHub aplica a la rama por defecto y no tiene excepciones, ni siquiera para
el dueño del repositorio:

- No se puede hacer push directo a `main`: todo cambio entra por pull request.
- El PR solo se puede fusionar si el check **Verificar** está en verde. No exige aprobaciones.
- Están bloqueados el force push y el borrado de `main`.

Flujo habitual:

```sh
git switch main && git pull
git switch -c feat/mi-cambio          # o fix/…, docs/…, chore/…
# … cambios …
npm run ci                            # la misma verificación del CI, en local
git commit -am "Describe el cambio"
git push -u origin feat/mi-cambio
gh pr create --fill                   # abre el PR; el CI corre solo
gh pr checks --watch                  # espera a "Verificar"
gh pr merge --squash --delete-branch  # fusiona → despliegue automático a producción
```

## Configuración de Cloudflare y GitHub (ya hecha; referencia para rehacerla)

En GitHub → Settings → Secrets and variables → Actions:

| Nombre | Tipo | Valor |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Secret | Token personalizado con el permiso *Account › Cloudflare Pages › Edit*, limitado a la cuenta |
| `CLOUDFLARE_ACCOUNT_ID` | Variable | ID de la cuenta de Cloudflare (`npx wrangler whoami`) |
| `CLOUDFLARE_PAGES_PROJECT` | Variable | `setun-nexus` |

Si falta `CLOUDFLARE_PAGES_PROJECT`, el job de despliegue se omite en vez de fallar.

Para recrear el proyecto de Pages:

```sh
npx wrangler pages project create setun-nexus --production-branch=main --force
```

La opción `--force` es necesaria con wrangler 4.17x o posterior. Sin ella, wrangler crea un **Worker** en vez de un
proyecto de Pages.

Si el token expira o se revoca, el job de despliegue falla con un error de autenticación. Crea uno nuevo con
el mismo permiso y reemplázalo con `gh secret set CLOUDFLARE_API_TOKEN`, que pide el valor sin mostrarlo.

---

© 2026 Jhon Alexis Paniagua Acevedo (Alex Acevedo). Todos los derechos reservados.
