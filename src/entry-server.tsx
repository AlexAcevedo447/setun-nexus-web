import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { App } from '@/app/App'
import { createContainer, readConfig, withPreloadedContent } from '@/app/container'
import { PAGE_META, renderHeadTags, renderRobots, renderSitemap } from '@/app/seo'
import { LOCALES, type Locale } from '@/shared/domain/locale'

/*
 * Entrada del prerender. `vite build --ssr` la compila a dist-ssr/ y scripts/prerender.ts la usa
 * para escribir el HTML estático de cada idioma, sitemap.xml y robots.txt.
 */

export { LOCALES, PAGE_META, renderHeadTags, renderRobots, renderSitemap }

export async function renderPage(locale: Locale): Promise<string> {
  const container = await withPreloadedContent(createContainer(readConfig()), locale)
  return renderToString(
    <StaticRouter location={PAGE_META[locale].path}>
      <App container={container} />
    </StaticRouter>,
  )
}
