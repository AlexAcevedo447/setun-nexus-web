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

export const CONTACT_EMAIL = 'contacto@setunnexus.com'

/** null = el enlace no se muestra (todavía no hay URL). */
export const SOCIAL_LINKS: { readonly github: string | null; readonly linkedin: string | null } = {
  github: 'https://github.com/AlexAcevedo447',
  linkedin: 'https://www.linkedin.com/in/jhonalexispaniaguaacevedo/',
}
