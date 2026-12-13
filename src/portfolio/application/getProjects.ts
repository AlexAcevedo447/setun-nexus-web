import type {
  PortfolioReadError,
  ProjectRepository,
} from '@/portfolio/application/ports/portfolioRepositories'
import type { Project, ProjectStatus } from '@/portfolio/domain/project'
import type { Locale } from '@/shared/domain/locale'
import { err, map, type Result } from '@/shared/domain/result'

export type GetProjectsQuery = { readonly locale: Locale }

/** Primero lo que ya tiene resultados; después lo que está en construcción. */
const SHOWCASE_ORDER: Record<ProjectStatus, number> = { published: 0, 'in-development': 1 }

/**
 * Caso de uso: listar los proyectos en el idioma del visitante.
 * Ordena los publicados antes que los que están en desarrollo, conservando el orden
 * del repositorio dentro de cada estado.
 */
export class GetProjects {
  private readonly projects: ProjectRepository

  constructor(deps: { projects: ProjectRepository }) {
    this.projects = deps.projects
  }

  async execute(query: GetProjectsQuery): Promise<Result<readonly Project[], PortfolioReadError>> {
    try {
      const result = await this.projects.findAll(query.locale)
      return map(result, (projects) =>
        // toSorted es estable y no muta lo que devolvió el repositorio.
        projects.toSorted((a, b) => SHOWCASE_ORDER[a.status] - SHOWCASE_ORDER[b.status]),
      )
    } catch {
      return err({ type: 'unavailable' })
    }
  }
}
