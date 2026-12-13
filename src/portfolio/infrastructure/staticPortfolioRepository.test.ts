import { describe, expect, it } from 'vitest'
import { StaticPortfolioRepository } from '@/portfolio/infrastructure/staticPortfolioRepository'

/** El contenido debe ser el mismo en ambos idiomas; solo cambian los textos. */
describe('StaticPortfolioRepository', () => {
  const repo = new StaticPortfolioRepository()

  it('ofrece los mismos servicios, en el mismo orden y categoría, en ES y EN', async () => {
    const [es, en] = await Promise.all([repo.services.findAll('es'), repo.services.findAll('en')])
    if (!es.ok || !en.ok) throw new Error('el adaptador estático no falla')

    const shape = (list: typeof es.value) => list.map((s) => [s.id, s.category])
    expect(shape(es.value)).toEqual(shape(en.value))
    expect(es.value.map((s) => s.title)).not.toEqual(en.value.map((s) => s.title))
  })

  it('ofrece los mismos proyectos, con el mismo estado y resultado, en ES y EN', async () => {
    const [es, en] = await Promise.all([repo.projects.findAll('es'), repo.projects.findAll('en')])
    if (!es.ok || !en.ok) throw new Error('el adaptador estático no falla')

    const shape = (list: typeof es.value) => list.map((p) => [p.id, p.status, p.outcome.kind, p.tags])
    expect(shape(es.value)).toEqual(shape(en.value))
  })
})
