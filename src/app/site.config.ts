/*
 * Datos públicos del sitio. Única fuente de verdad para URLs absolutas (canonical, hreflang,
 * Open Graph, sitemap y robots) y para los enlaces de contacto del pie.
 */

/**
 * Origen público del sitio, sin barra final.
 *
 * Dominio definitivo: https://setunnexus.com. Mientras no esté comprado y conectado a
 * Cloudflare Pages, el sitio vive en pages.dev; apuntar canonical y og:image a un dominio que
 * no resuelve rompería las vistas previas al compartir y la indexación.
 * Al conectar el dominio, cambia SOLO esta línea a 'https://setunnexus.com'.
 */
export const SITE_ORIGIN = 'https://setun-nexus.pages.dev'

/**
 * Correo público del pie. null = no se muestra en ninguna parte del sitio.
 *
 * Oculto hasta que setunnexus.com esté comprado y tenga buzón (registros MX): hoy un correo a
 * esa dirección rebotaría. Para reactivarlo, cambia esta línea a:
 *   export const CONTACT_EMAIL: string | null = 'contacto@setunnexus.com'
 */
export const CONTACT_EMAIL: string | null = null

/**
 * Nombre profesional: el único que aparece en el sitio (Sobre mí, pie y metadatos).
 * El nombre legal se usa solo en la política de privacidad, donde la ley exige identificar
 * al responsable del tratamiento; no lo escribas en ninguna otra parte del sitio.
 */
export const PROFESSIONAL_NAME = 'Alex Acevedo'

/** null = el enlace no se muestra (todavía no hay URL). */
export const SOCIAL_LINKS: { readonly github: string | null; readonly linkedin: string | null } = {
  github: 'https://github.com/AlexAcevedo447',
  linkedin: 'https://www.linkedin.com/in/jhonalexispaniaguaacevedo/',
}

/*
 * Observabilidad. Ambos valores son públicos por diseño (terminan en el JavaScript del sitio).
 * null = desactivado. Solo se activan cuando el sitio se sirve desde SITE_ORIGIN: ni el CI, ni
 * Lighthouse, ni el desarrollo local envían datos. Qué recoge cada uno: docs/datos-recogidos.md.
 */

/** Cloudflare Web Analytics: token del sitio (Analytics & Logs → Web Analytics → Add a site). */
export const WEB_ANALYTICS_TOKEN: string | null = '3f47a4448857451abc8405c431782cb2'

/** Sentry: DSN del proyecto (Settings → Projects → Client Keys). Región UE (ingest.de). */
export const SENTRY_DSN: string | null =
  'https://48b96f54980e338aa056bd45c76db52c@o4512592361816064.ingest.de.sentry.io/4512592404873296'
