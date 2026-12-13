/*
 * Limpieza de datos personales antes de que un evento o una miga de pan salga hacia Sentry.
 * Funciones puras (sin importar el SDK) para poder probarlas sin navegador.
 */

/** Lo que tocamos de un evento de Sentry. El resto del evento pasa sin cambios. */
export type ScrubbableEvent = {
  user?: unknown
  request?: {
    url?: string
    headers?: Record<string, string>
    cookies?: unknown
    query_string?: unknown
    data?: unknown
  }
}

export type ScrubbableBreadcrumb = {
  category?: string
  data?: { [key: string]: unknown; url?: unknown; from?: unknown; to?: unknown }
}

/** Quita query string y fragmento: pueden llevar datos que el visitante escribió. */
export function stripUrl(url: string): string {
  const cut = url.search(/[?#]/)
  return cut === -1 ? url : url.slice(0, cut)
}

/** Ningún dato del usuario, cookie, cabecera salvo User-Agent, query ni cuerpo de la petición. */
export function scrubEvent<E extends ScrubbableEvent>(event: E): E {
  delete event.user
  if (event.request) {
    const userAgent = event.request.headers?.['User-Agent']
    event.request.headers = userAgent ? { 'User-Agent': userAgent } : {}
    delete event.request.cookies
    delete event.request.query_string
    delete event.request.data
    if (event.request.url) event.request.url = stripUrl(event.request.url)
  }
  return event
}

/** Categorías que podrían contener lo que el visitante escribe o datos de depuración. */
const DROPPED_CATEGORIES = new Set(['console', 'ui.input'])

export function scrubBreadcrumb<B extends ScrubbableBreadcrumb>(breadcrumb: B): B | null {
  if (breadcrumb.category && DROPPED_CATEGORIES.has(breadcrumb.category)) return null
  const data = breadcrumb.data
  if (data) {
    for (const key of ['url', 'from', 'to'] as const) {
      const value = data[key]
      if (typeof value === 'string') data[key] = stripUrl(value)
    }
  }
  return breadcrumb
}
