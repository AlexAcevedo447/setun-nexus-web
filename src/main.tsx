import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from '@/app/App'
import { createContainer, readConfig, withPreloadedContent } from '@/app/container'
import { startObservability } from '@/app/observability'
import { localeFromPath } from '@/shared/presentation/i18n/locale'
import '@/shared/ui/index.css'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('No se encontró el elemento #root en index.html')

// El contenedor se crea una sola vez, fuera de React: referencias estables. Antes del primer
// render se consulta el contenido del idioma de la URL, igual que en el prerender.
const locale = localeFromPath(window.location.pathname)
const container = await withPreloadedContent(createContainer(readConfig()), locale)

const app = (
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App container={container} />
  </BrowserRouter>
)

// En producción el HTML viene prerenderizado (scripts/prerender.ts): se hidrata.
// En desarrollo #root llega vacío: se renderiza desde cero.
if (rootElement.firstElementChild) hydrateRoot(rootElement, app)
else createRoot(rootElement).render(app)

startObservability()
