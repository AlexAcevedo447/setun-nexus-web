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
| `npm run build` | build de producción en `dist/` |

Variables de entorno: copia `.env.example` como `.env.local`.

## Arquitectura

Cada módulo (`contact`, `portfolio`, `telemetry`, `shared`) tiene las capas `domain`, `application`,
`infrastructure` y `presentation`. Las dependencias apuntan hacia adentro y un módulo no importa a otro;
solo `src/app` (composition root) conoce las implementaciones concretas. `tests/architecture.test.ts`
lo hace cumplir.

## Integración continua y despliegue

`.github/workflows/ci.yml`:

- **Pull request:** typecheck → lint → tests unitarios → test de arquitectura → build. No despliega.
- **Push a `main`:** lo mismo y, **solo si todo pasa**, publica en Cloudflare Pages el mismo `dist/` que se verificó.

### Configuración inicial (una sola vez)

1. **Proyecto de Pages en modo Direct Upload.** No lo conectes a GitHub desde Cloudflare: si lo conectas,
   Cloudflare compila cada push por su cuenta y se salta el CI.
   ```sh
   npx wrangler login
   npx wrangler pages project create <nombre-del-proyecto> --production-branch=main
   ```
2. **Token de API** en Cloudflare → My Profile → API Tokens → Create Token → Custom, con el permiso
   *Account › Cloudflare Pages › Edit*, limitado a tu cuenta.
3. **En GitHub** → Settings → Secrets and variables → Actions:
   - Secret `CLOUDFLARE_API_TOKEN`
   - Variable `CLOUDFLARE_ACCOUNT_ID`
   - Variable `CLOUDFLARE_PAGES_PROJECT`

   Mientras falte `CLOUDFLARE_PAGES_PROJECT`, el job de despliegue se omite en vez de fallar.
4. **Protección de `main`** → Settings → Rules → Rulesets: exigir pull request y el check **Verificar**
   antes de fusionar.
5. **Dominio propio** → en Cloudflare Pages → Custom domains.
