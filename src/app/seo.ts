import { PROFESSIONAL_NAME, SITE_ORIGIN } from '@/app/site.config'
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/shared/domain/locale'

/*
 * SEO de las páginas públicas. Lo usan dos consumidores:
 *  - el prerender (scripts/prerender.ts), que escribe estas etiquetas en el HTML estático de
 *    cada idioma, sitemap.xml y robots.txt: es lo que ven buscadores y vistas previas al compartir;
 *  - SiteLayout, que mantiene título, descripción y canonical al cambiar de idioma sin recargar.
 */

export type PageMeta = {
  readonly locale: Locale
  /** Ruta de la página, empezando por "/". */
  readonly path: string
  readonly title: string
  readonly description: string
  readonly ogImage: string
  readonly ogImageAlt: string
  /** Formato de Open Graph: idioma_TERRITORIO. */
  readonly ogLocale: string
}

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const

export const PAGE_META: Record<Locale, PageMeta> = {
  es: {
    locale: 'es',
    path: '/',
    title: 'Software a la medida · SETUN Nexus',
    description:
      'Software a la medida para empresas que necesitan más que una solución genérica: web, móvil, ERP e IoT, con especialidad en logística.',
    ogImage: '/og/og-es.png',
    ogImageAlt: 'SETUN Nexus · Software a la medida · ERP, IoT y logística',
    ogLocale: 'es_CO',
  },
  en: {
    locale: 'en',
    path: '/en',
    title: 'Custom software · SETUN Nexus',
    description:
      'Custom software for businesses that need more than an off-the-shelf solution: web, mobile, ERP and IoT, specialized in logistics.',
    ogImage: '/og/og-en.png',
    ogImageAlt: 'SETUN Nexus · Custom software · ERP, IoT & logistics',
    ogLocale: 'en_US',
  },
}

/** Idioma de las URLs sin idioma explícito (x-default). */
const X_DEFAULT: Locale = DEFAULT_LOCALE

export const absoluteUrl = (path: string): string => new URL(path, `${SITE_ORIGIN}/`).href

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

/** Etiquetas del <head> de una página: title, description, canonical, hreflang y Open Graph. */
export function renderHeadTags(locale: Locale): string {
  const page = PAGE_META[locale]
  const meta = (attr: 'name' | 'property', key: string, content: string) =>
    `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`

  return [
    `<title>${escapeHtml(page.title)}</title>`,
    meta('name', 'description', page.description),
    meta('name', 'author', PROFESSIONAL_NAME),
    `<link rel="canonical" href="${absoluteUrl(page.path)}" />`,
    ...LOCALES.map(
      (l) => `<link rel="alternate" hreflang="${l}" href="${absoluteUrl(PAGE_META[l].path)}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${absoluteUrl(PAGE_META[X_DEFAULT].path)}" />`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', 'SETUN Nexus'),
    meta('property', 'og:url', absoluteUrl(page.path)),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    meta('property', 'og:locale', page.ogLocale),
    ...LOCALES.filter((l) => l !== locale).map((l) =>
      meta('property', 'og:locale:alternate', PAGE_META[l].ogLocale),
    ),
    meta('property', 'og:image', absoluteUrl(page.ogImage)),
    meta('property', 'og:image:type', 'image/png'),
    meta('property', 'og:image:width', String(OG_IMAGE_SIZE.width)),
    meta('property', 'og:image:height', String(OG_IMAGE_SIZE.height)),
    meta('property', 'og:image:alt', page.ogImageAlt),
    meta('name', 'twitter:card', 'summary_large_image'),
  ].join('\n    ')
}

/** sitemap.xml con las alternativas de idioma de cada URL. */
export function renderSitemap(): string {
  const alternates = [
    ...LOCALES.map(
      (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${absoluteUrl(PAGE_META[l].path)}"/>`,
    ),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(PAGE_META[X_DEFAULT].path)}"/>`,
  ].join('\n')

  const urls = LOCALES.map(
    (l) => `  <url>\n    <loc>${absoluteUrl(PAGE_META[l].path)}</loc>\n${alternates}\n  </url>`,
  ).join('\n')

  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    `${urls}\n</urlset>\n`
  )
}

export function renderRobots(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`
}
