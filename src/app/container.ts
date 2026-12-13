import { SendContactMessage } from '@/contact/application/sendContactMessage'
import type { ContactMessageSender } from '@/contact/application/ports/contactMessageSender'
import { HttpContactMessageSender } from '@/contact/infrastructure/httpContactMessageSender'
import { InMemoryContactMessageSender } from '@/contact/infrastructure/inMemoryContactMessageSender'
import { UnconfiguredContactMessageSender } from '@/contact/infrastructure/unconfiguredContactMessageSender'
import type { ContactDependencies } from '@/contact/presentation/contactDependencies'
import { GetProjects } from '@/portfolio/application/getProjects'
import { GetServices } from '@/portfolio/application/getServices'
import { StaticPortfolioRepository } from '@/portfolio/infrastructure/staticPortfolioRepository'
import type { PortfolioDependencies } from '@/portfolio/presentation/portfolioDependencies'
import type { Locale } from '@/shared/domain/locale'
import { SystemClock } from '@/shared/infrastructure/systemClock'
import { WatchColdRoom } from '@/telemetry/application/watchColdRoom'
import { SimulatedTelemetrySource } from '@/telemetry/infrastructure/simulatedTelemetrySource'
import type { TelemetryDependencies } from '@/telemetry/presentation/telemetryDependencies'

/*
 * Composition root: el ÚNICO lugar que conoce implementaciones concretas.
 * Cada módulo expone en su presentación el tipo de dependencias que necesita;
 * aquí se construyen y se cablean.
 */

export type AppConfig = {
  /** Endpoint HTTP que recibe los mensajes de contacto (VITE_CONTACT_ENDPOINT). */
  readonly contactEndpoint: string | undefined
  readonly isDev: boolean
}

export type AppContainer = {
  readonly contact: ContactDependencies
  readonly portfolio: PortfolioDependencies
  readonly telemetry: TelemetryDependencies
}

export function readConfig(): AppConfig {
  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT?.trim()
  return {
    contactEndpoint: endpoint ? endpoint : undefined,
    isDev: import.meta.env.DEV,
  }
}

export function createContainer(config: AppConfig): AppContainer {
  const clock = new SystemClock()
  const portfolioContent = new StaticPortfolioRepository()

  return {
    contact: {
      sendContactMessage: new SendContactMessage({
        sender: selectContactSender(config),
        clock,
      }),
    },
    portfolio: {
      getServices: new GetServices({ services: portfolioContent.services }),
      getProjects: new GetProjects({ projects: portfolioContent.projects }),
    },
    telemetry: {
      // Panel de demostración: siempre simulado, también en producción (lleva la etiqueta DEMO).
      watchColdRoom: new WatchColdRoom({ source: new SimulatedTelemetrySource({ clock }) }),
    },
  }
}

function selectContactSender(config: AppConfig): ContactMessageSender {
  if (config.contactEndpoint) {
    return new HttpContactMessageSender({ endpoint: config.contactEndpoint })
  }
  // Sin endpoint: en desarrollo se simula; en producción se falla de forma explícita.
  return config.isDev ? new InMemoryContactMessageSender() : new UnconfiguredContactMessageSender()
}

/**
 * Consulta el contenido del portafolio de un idioma antes del primer render y devuelve un
 * contenedor que lo entrega ya resuelto. Lo usan el prerender y la hidratación del cliente,
 * para que ambos rendericen el mismo HTML. Si la consulta falla, la sección carga como siempre.
 */
export async function withPreloadedContent(container: AppContainer, locale: Locale): Promise<AppContainer> {
  const { getServices, getProjects } = container.portfolio
  const [services, projects] = await Promise.all([
    getServices.execute({ locale }),
    getProjects.execute({ locale }),
  ])
  if (!services.ok || !projects.ok) return container
  return {
    ...container,
    portfolio: {
      ...container.portfolio,
      preloaded: { locale, services: services.value, projects: projects.value },
    },
  }
}
