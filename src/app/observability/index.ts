import { SENTRY_DSN, SITE_ORIGIN, WEB_ANALYTICS_TOKEN } from '@/app/site.config'

/**
 * Arranca la analítica y el monitoreo de errores, solo en producción (SITE_ORIGIN) y solo los
 * que tengan configuración en site.config.ts.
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
 * Los errores que ocurran antes se guardan y se envían al iniciar.
 */
function loadErrorMonitoring(dsn: string): void {
  const pending: unknown[] = []
  const onError = (event: ErrorEvent) => pending.push(event.error ?? event.message)
  const onRejection = (event: PromiseRejectionEvent) => pending.push(event.reason)
  window.addEventListener('error', onError)
  window.addEventListener('unhandledrejection', onRejection)

  const start = () =>
    void import('@/app/observability/errorMonitoring').then(({ startErrorMonitoring }) => {
      window.removeEventListener('error', onError)
      window.removeEventListener('unhandledrejection', onRejection)
      startErrorMonitoring(dsn, pending)
    })

  const whenIdle = () =>
    'requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 5000 }) : setTimeout(start, 2000)
  if (document.readyState === 'complete') whenIdle()
  else window.addEventListener('load', whenIdle, { once: true })
}
