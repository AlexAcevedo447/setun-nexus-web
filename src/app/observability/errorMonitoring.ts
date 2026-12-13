import * as Sentry from '@sentry/browser'
import { scrubBreadcrumb, scrubEvent } from '@/app/observability/scrub'

/**
 * Sentry solo para errores: sin trazas de rendimiento, sin Session Replay, sin sesiones y sin
 * datos personales (sendDefaultPii: false + limpieza en beforeSend / beforeBreadcrumb).
 * Este archivo se importa de forma diferida (ver index.ts) para no pesar en la carga inicial.
 */
export function startErrorMonitoring(dsn: string, pending: readonly unknown[]): void {
  Sentry.init({
    dsn,
    release: __APP_RELEASE__,
    environment: 'production',
    // Recolección mínima (los valores por defecto del SDK v11 recogen casi todo):
    // userInfo: false también evita que Sentry infiera la IP del visitante ("{{auto}}").
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: { request: { allow: ['User-Agent'] }, response: false },
      httpBodies: [],
      urlQueryParams: false,
    },
    // Sin "BrowserSession": no se envía un registro por cada visita, solo errores.
    integrations: (defaults) => defaults.filter((integration) => integration.name !== 'BrowserSession'),
    beforeSend: (event) => scrubEvent(event),
    beforeBreadcrumb: (breadcrumb) => scrubBreadcrumb(breadcrumb),
  })

  for (const error of pending) Sentry.captureException(error)
}
