import type { ReactNode } from 'react'
import type { AppContainer } from '@/app/container'
import { ContactDependencies } from '@/contact/presentation/contactDependencies'
import { PortfolioDependencies } from '@/portfolio/presentation/portfolioDependencies'
import { TelemetryDependencies } from '@/telemetry/presentation/telemetryDependencies'

/** Entrega a cada módulo su porción del contenedor. Un Provider por módulo. */
export function AppProviders({
  container,
  children,
}: {
  container: AppContainer
  children: ReactNode
}) {
  return (
    <ContactDependencies.Provider value={container.contact}>
      <PortfolioDependencies.Provider value={container.portfolio}>
        <TelemetryDependencies.Provider value={container.telemetry}>{children}</TelemetryDependencies.Provider>
      </PortfolioDependencies.Provider>
    </ContactDependencies.Provider>
  )
}
