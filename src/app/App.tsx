import { StrictMode } from 'react'
import { AppProviders } from '@/app/AppProviders'
import { AppRoutes } from '@/app/AppRoutes'
import type { AppContainer } from '@/app/container'

/** Árbol común al cliente (BrowserRouter) y al prerender (StaticRouter). */
export function App({ container }: { container: AppContainer }) {
  return (
    <StrictMode>
      <AppProviders container={container}>
        <AppRoutes />
      </AppProviders>
    </StrictMode>
  )
}
