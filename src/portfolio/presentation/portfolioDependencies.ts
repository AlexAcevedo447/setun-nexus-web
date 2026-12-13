import type { GetProjects } from '@/portfolio/application/getProjects'
import type { GetServices } from '@/portfolio/application/getServices'
import { createDependencyContext } from '@/shared/presentation/di/createDependencyContext'

/** Lo que la presentación del portafolio necesita. Lo provee el composition root (src/app). */
export type PortfolioDependencies = {
  readonly getServices: GetServices
  readonly getProjects: GetProjects
}

export const PortfolioDependencies = createDependencyContext<PortfolioDependencies>('Portfolio')
