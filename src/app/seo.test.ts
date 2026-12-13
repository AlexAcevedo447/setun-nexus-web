import { describe, expect, it } from 'vitest'
import { absoluteUrl, PAGE_META, renderHeadTags, renderRobots, renderSitemap } from '@/app/seo'
import { PROFESSIONAL_NAME, SITE_ORIGIN } from '@/app/site.config'
import { LOCALES } from '@/shared/domain/locale'

describe('SITE_ORIGIN', () => {
  it('es un origen https sin ruta ni barra final', () => {
    const url = new URL(SITE_ORIGIN)
    expect(url.protocol).toBe('https:')
    expect(SITE_ORIGIN).toBe(url.origin)
  })
})

describe('PAGE_META', () => {
  it('usa los títulos acordados', () => {
    expect(PAGE_META.es.title).toBe('Software a la medida · SETUN Nexus')
    expect(PAGE_META.en.title).toBe('Custom software · SETUN Nexus')
  })

  it.each(LOCALES)('la descripción en "%s" cabe en el resultado de búsqueda (50–160 caracteres)', (locale) => {
    const { length } = PAGE_META[locale].description
    expect(length).toBeGreaterThanOrEqual(50)
    expect(length).toBeLessThanOrEqual(160)
  })

  it('cada idioma tiene su propia ruta e imagen', () => {
    expect(PAGE_META.es.path).toBe('/')
    expect(PAGE_META.en.path).toBe('/en')
    expect(PAGE_META.es.ogImage).not.toBe(PAGE_META.en.ogImage)
  })
})

describe('renderHeadTags', () => {
  it.each(LOCALES)('en "%s" declara canonical propio, hreflang de ambos idiomas y x-default', (locale) => {
    const head = renderHeadTags(locale)
    expect(head).toContain(`<link rel="canonical" href="${absoluteUrl(PAGE_META[locale].path)}" />`)
    expect(head).toContain(`hreflang="es" href="${SITE_ORIGIN}/"`)
    expect(head).toContain(`hreflang="en" href="${SITE_ORIGIN}/en"`)
    expect(head).toContain(`hreflang="x-default" href="${SITE_ORIGIN}/"`)
  })

  it.each(LOCALES)('en "%s" usa URLs absolutas en Open Graph', (locale) => {
    const head = renderHeadTags(locale)
    expect(head).toContain(`property="og:image" content="${SITE_ORIGIN}${PAGE_META[locale].ogImage}"`)
    expect(head).toContain(`property="og:url" content="${absoluteUrl(PAGE_META[locale].path)}"`)
    expect(head).toContain('name="twitter:card" content="summary_large_image"')
  })

  it.each(LOCALES)('en "%s" declara como autor el nombre profesional', (locale) => {
    expect(PROFESSIONAL_NAME).toBe('Alex Acevedo')
    expect(renderHeadTags(locale)).toContain('<meta name="author" content="Alex Acevedo" />')
  })

  it('escapa el texto de los atributos', () => {
    expect(renderHeadTags('en')).toContain('ERP, IoT &amp; logistics')
  })
})

describe('sitemap.xml y robots.txt', () => {
  it('el sitemap lista cada idioma con sus alternativas', () => {
    const xml = renderSitemap()
    for (const locale of LOCALES) {
      expect(xml).toContain(`<loc>${absoluteUrl(PAGE_META[locale].path)}</loc>`)
    }
    expect(xml.match(/hreflang="x-default"/g)).toHaveLength(LOCALES.length)
  })

  it('robots.txt permite todo y apunta al sitemap absoluto', () => {
    expect(renderRobots()).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`)
  })
})
