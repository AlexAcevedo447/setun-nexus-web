/**
 * Prerender: convierte el build de la SPA en HTML estático por idioma.
 *
 *   dist/index.html  → "/"   (español)
 *   dist/en.html     → "/en" (inglés; Cloudflare Pages lo sirve en /en sin redirección)
 *   dist/sitemap.xml, dist/robots.txt
 *
 * Cada página lleva su <html lang>, sus etiquetas SEO y el HTML de la app ya renderizado, que el
 * cliente hidrata. Así buscadores y vistas previas al compartir (que no ejecutan JavaScript) ven
 * el contenido y los metadatos de cada idioma.
 *
 * Requiere antes: `vite build` (dist/) y `vite build --ssr src/entry-server.tsx --outDir dist-ssr`.
 * Falla (código 1) si el resultado no tiene lo esencial: el CI no despliega un HTML roto.
 */
import { access, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

type Locale = 'es' | 'en'

/** Lo que exporta src/entry-server.tsx (se declara aquí: este script no resuelve el alias @/). */
type EntryServer = {
  LOCALES: readonly Locale[]
  PAGE_META: Record<Locale, { path: string; title: string }>
  renderPage(locale: Locale): Promise<string>
  renderHeadTags(locale: Locale): string
  renderSitemap(): string
  renderRobots(): string
}

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const SSR_DIR = join(ROOT, 'dist-ssr')

const SEO_BLOCK = /<!-- seo:start[\s\S]*?<!-- seo:end -->/
const ROOT_DIV = '<div id="root"></div>'
const HTML_LANG = '<html lang="es">'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`[prerender] ${message}`)
}

/** Ruta pública → archivo en dist/. */
const fileFor = (path: string) => (path === '/' ? 'index.html' : `${path.slice(1)}.html`)

const entry = (await import(pathToFileURL(join(SSR_DIR, 'entry-server.js')).href)) as EntryServer
const template = await readFile(join(DIST, 'index.html'), 'utf8')

assert(SEO_BLOCK.test(template), 'index.html no tiene el bloque <!-- seo:start --> … <!-- seo:end -->')
assert(template.includes(ROOT_DIV), `index.html no tiene ${ROOT_DIV}`)
assert(template.includes(HTML_LANG), `index.html no empieza con ${HTML_LANG}`)

for (const locale of entry.LOCALES) {
  const page = entry.PAGE_META[locale]
  const appHtml = await entry.renderPage(locale)

  // Reemplazos con función: el contenido no se interpreta como patrón ($&, $1…).
  const html = template
    .replace(HTML_LANG, () => `<html lang="${locale}">`)
    .replace(SEO_BLOCK, () => entry.renderHeadTags(locale))
    .replace(ROOT_DIV, () => `<div id="root">${appHtml}</div>`)

  assert(/<h1[\s>]/.test(appHtml), `"${page.path}" no tiene <h1>`)
  assert(html.includes(`<title>${page.title}</title>`), `"${page.path}" no tiene su <title>`)
  assert(html.includes('hreflang="x-default"'), `"${page.path}" no tiene hreflang x-default`)

  await writeFile(join(DIST, fileFor(page.path)), html)
  console.log(`[prerender] ${page.path.padEnd(4)} → dist/${fileFor(page.path)}`)
}

await writeFile(join(DIST, 'sitemap.xml'), entry.renderSitemap())
await writeFile(join(DIST, 'robots.txt'), entry.renderRobots())
console.log('[prerender] dist/sitemap.xml, dist/robots.txt')

// Sin 404.html, Cloudflare Pages trata el sitio como SPA y responde 200 a cualquier ruta.
await access(join(DIST, '404.html')).catch(() => assert(false, 'falta dist/404.html (public/404.html)'))
const notFound = await readFile(join(DIST, '404.html'), 'utf8')
assert(notFound.includes('name="robots" content="noindex'), '404.html debe llevar <meta name="robots" content="noindex">')

await rm(SSR_DIR, { recursive: true, force: true })
