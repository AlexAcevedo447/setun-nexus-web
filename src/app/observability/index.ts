import type { RootOptions } from 'react-dom/client'
import { SENTRY_DSN, SITE_ORIGIN, WEB_ANALYTICS_TOKEN } from '@/app/site.config'

/** Un error pendiente de enviar a Sentry. */
export type CapturedError = {
  readonly error: unknown
  /** Pila de componentes de React, si el error salió de React. */
  readonly componentStack?: string | undefined
  readonly handled: boolean
  readonly source: 'react' | 'global'
}

type Capture = (captured: CapturedError) => void

/** true solo en producción y con SENTRY_DSN configurado. */
let monitoring = false
/** Envía a Sentry; null mientras el SDK no ha cargado. */
let capture: Capture | null = null
/** Errores ocurridos antes de que cargue el SDK. */
const queue: CapturedError[] = []

function report(captured: CapturedError): void {
  if (!monitoring) return
  if (capture) capture(captured)
  else queue.push(captured)
}

/**
 * Manejadores de errores de React 19 para createRoot / hydrateRoot.
 *
 * Por defecto React 19 reporta los errores no capturados y los recuperables (p. ej. un
 * desajuste de hidratación con el HTML prerenderizado) con reportError(), sin la pila de
 * componentes, y los capturados por un error boundary SOLO en consola, sin llegar a Sentry.
 * Estos manejadores envían los tres tipos con su pila de componentes. Equivalen a
 * Sentry.reactErrorHandler, que exige @sentry/react y cargar Sentry por adelantado; así
 * Sentry sigue cargándose en diferido. Al reemplazar los de React, nada se reporta dos veces.
 */
export const reactErrorHandlers = {
  onUncaughtError: (error, info) => {
    console.error(error)
    report({ error, componentStack: info.componentStack, handled: false, source: 'react' })
  },
  onCaughtError: (error, info) => {
    console.error(error)
    report({ error, componentStack: info.componentStack, handled: true, source: 'react' })
  },
  onRecoverableError: (error, info) => {
    console.error(error)
    report({ error, componentStack: info.componentStack, handled: true, source: 'react' })
  },
} satisfies Pick<RootOptions, 'onUncaughtError' | 'onCaughtError' | 'onRecoverableError'>

/**
 * Arranca la analítica y el monitoreo de errores, solo en producción (SITE_ORIGIN) y solo los
 * que tengan configuración en site.config.ts. Se llama ANTES del primer render, para que los
 * errores del render inicial queden en la cola.
 */
export function startObservability(): void {
  if (window.location.origin !== SITE_ORIGIN) return
  if (WEB_ANALYTICS_TOKEN) loadWebAnalytics(WEB_ANALYTICS_TOKEN)
  if (SENTRY_DSN) loadErrorMonitoring(SENTRY_DSN)
}

/** Cloudflare Web Analytics: sin cookies. `spa` cuenta también los cambios de idioma sin recarga. */
function loadWebAnalytics(token: string): void {
  const script = document.createElement('script')
  script.defer = true
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js'
  script.dataset.cfBeacon = JSON.stringify({ token, spa: true })
  document.head.append(script)
}

/**
 * Sentry pesa decenas de KB: se descarga cuando el navegador queda libre tras la carga.
 * Hasta entonces, los errores globales y los de React se guardan en la cola; al iniciar se
 * envían y los globales pasan a manos del propio SDK.
 */
function loadErrorMonitoring(dsn: string): void {
  monitoring = true
  const onError = (event: ErrorEvent) =>
    report({ error: event.error ?? event.message, handled: false, source: 'global' })
  const onRejection = (event: PromiseRejectionEvent) =>
    report({ error: event.reason, handled: false, source: 'global' })
  window.addEventListener('error', onError)
  window.addEventListener('unhandledrejection', onRejection)

  const start = () =>
    void import('@/app/observability/errorMonitoring').then(({ startErrorMonitoring }) => {
      window.removeEventListener('error', onError)
      window.removeEventListener('unhandledrejection', onRejection)
      capture = startErrorMonitoring(dsn)
      for (const captured of queue.splice(0)) capture(captured)
    })

  const whenIdle = () =>
    'requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 5000 }) : setTimeout(start, 2000)
  if (document.readyState === 'complete') whenIdle()
  else window.addEventListener('load', whenIdle, { once: true })
}
