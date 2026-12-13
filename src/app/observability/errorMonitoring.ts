import * as Sentry from '@sentry/browser'
import type { CapturedError } from '@/app/observability'
import { scrubBreadcrumb, scrubEvent } from '@/app/observability/scrub'

/**
 * Sentry solo para errores: sin trazas de rendimiento, sin Session Replay, sin sesiones y sin
 * datos personales (sendDefaultPii: false + limpieza en beforeSend / beforeBreadcrumb).
 * Sin logs (enableLogs no se activa). Se importa en diferido (ver index.ts) para no pesar en
 * la carga inicial.
 */
export function startErrorMonitoring(dsn: string): (captured: CapturedError) => void {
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

  return ({ error, componentStack, handled, source }) => {
    Sentry.withScope((scope) => {
      if (componentStack) scope.setContext('react', { componentStack })
      Sentry.captureException(error, {
        mechanism: {
          type: source === 'react' ? 'auto.function.react.error_handler' : 'auto.browser.global_handlers',
          handled,
        },
      })
    })
  }
}
