import { describe, expect, it } from 'vitest'
import { GetProjects } from '@/portfolio/application/getProjects'
import type {
  PortfolioReadError,
  ProjectRepository,
} from '@/portfolio/application/ports/portfolioRepositories'
import type { Project } from '@/portfolio/domain/project'
import type { Locale } from '@/shared/domain/locale'
import { err, ok, type Result } from '@/shared/domain/result'

// ── Doble de prueba del puerto ───────────────────────────────────────────
class FakeProjectRepository implements ProjectRepository {
  readonly requestedLocales: Locale[] = []
  private readonly projects: readonly Project[]
  private readonly behavior: 'ok' | 'fail' | 'throw'

  constructor(projects: readonly Project[] = [], behavior: 'ok' | 'fail' | 'throw' = 'ok') {
    this.projects = projects
    this.behavior = behavior
  }

  async findAll(locale: Locale): Promise<Result<readonly Project[], PortfolioReadError>> {
    this.requestedLocales.push(locale)
    if (this.behavior === 'throw') throw new Error('adaptador roto')
    if (this.behavior === 'fail') return err({ type: 'unavailable' })
    return ok(this.projects)
  }
}

const base = { title: '', problem: '', solution: '', tags: [] }
const inDevelopment = (id: string): Project => ({
  ...base,
  id,
  status: 'in-development',
  outcome: { kind: 'pending' },
})
const published = (id: string): Project => ({
  ...base,
  id,
  status: 'published',
  outcome: { kind: 'achieved', summary: 'resultado medible' },
})

const ids = (r: Result<readonly Project[], PortfolioReadError>) => (r.ok ? r.value.map((p) => p.id) : r)

describe('GetProjects', () => {
  it('pide los proyectos en el idioma del visitante', async () => {
    const repo = new FakeProjectRepository([inDevelopment('monitor')])

    const result = await new GetProjects({ projects: repo }).execute({ locale: 'en' })

    expect(repo.requestedLocales).toEqual(['en'])
    expect(ids(result)).toEqual(['monitor'])
  })

  it('muestra los publicados antes que los que están en desarrollo, conservando el orden dentro de cada estado', async () => {
    const repo = new FakeProjectRepository([
      inDevelopment('dev-1'),
      published('pub-1'),
      inDevelopment('dev-2'),
      published('pub-2'),
    ])

    const result = await new GetProjects({ projects: repo }).execute({ locale: 'es' })

    expect(ids(result)).toEqual(['pub-1', 'pub-2', 'dev-1', 'dev-2'])
  })

  it('no muta la lista que devolvió el repositorio', async () => {
    const original = [inDevelopment('dev'), published('pub')]
    const repo = new FakeProjectRepository(original)

    await new GetProjects({ projects: repo }).execute({ locale: 'es' })

    expect(original.map((p) => p.id)).toEqual(['dev', 'pub'])
  })

  it('devuelve una lista vacía si no hay proyectos', async () => {
    const result = await new GetProjects({ projects: new FakeProjectRepository() }).execute({ locale: 'es' })

    expect(result).toEqual(ok([]))
  })

  it('propaga el error del puerto', async () => {
    const repo = new FakeProjectRepository([], 'fail')

    expect(await new GetProjects({ projects: repo }).execute({ locale: 'es' })).toEqual({
      ok: false,
      error: { type: 'unavailable' },
    })
  })

  it('convierte una excepción del adaptador en "unavailable" sin lanzar', async () => {
    const repo = new FakeProjectRepository([], 'throw')

    await expect(new GetProjects({ projects: repo }).execute({ locale: 'es' })).resolves.toEqual({
      ok: false,
      error: { type: 'unavailable' },
    })
  })
})
