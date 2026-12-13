import type { GetProjects } from '@/portfolio/application/getProjects'
import type { GetServices } from '@/portfolio/application/getServices'
import type { Project } from '@/portfolio/domain/project'
import type { Service } from '@/portfolio/domain/service'
import type { Locale } from '@/shared/domain/locale'
import { createDependencyContext } from '@/shared/presentation/di/createDependencyContext'

/**
 * Datos ya consultados para un idioma. El composition root los obtiene antes del primer render
 * (en el prerender y al hidratar) para que el HTML estático incluya servicios y proyectos y el
 * primer render del cliente coincida con él.
 */
export type PortfolioPreload = {
  readonly locale: Locale
  readonly services: readonly Service[]
  readonly projects: readonly Project[]
}

/** Lo que la presentación del portafolio necesita. Lo provee el composition root (src/app). */
export type PortfolioDependencies = {
  readonly getServices: GetServices
  readonly getProjects: GetProjects
  readonly preloaded?: PortfolioPreload
}

export const PortfolioDependencies = createDependencyContext<PortfolioDependencies>('Portfolio')
