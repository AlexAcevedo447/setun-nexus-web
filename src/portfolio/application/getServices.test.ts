import { describe, expect, it } from 'vitest'
import { GetServices } from '@/portfolio/application/getServices'
import type {
  PortfolioReadError,
  ServiceRepository,
} from '@/portfolio/application/ports/portfolioRepositories'
import {
  isPrimaryService,
  SERVICE_CATEGORIES,
  type Service,
  type ServiceCategory,
} from '@/portfolio/domain/service'
import type { Locale } from '@/shared/domain/locale'
import { err, ok, type Result } from '@/shared/domain/result'

// ── Doble de prueba del puerto ───────────────────────────────────────────
class FakeServiceRepository implements ServiceRepository {
  readonly requestedLocales: Locale[] = []
  private readonly services: readonly Service[]
  private readonly behavior: 'ok' | 'fail' | 'throw'

  constructor(services: readonly Service[] = [], behavior: 'ok' | 'fail' | 'throw' = 'ok') {
    this.services = services
    this.behavior = behavior
  }

  async findAll(locale: Locale): Promise<Result<readonly Service[], PortfolioReadError>> {
    this.requestedLocales.push(locale)
    if (this.behavior === 'throw') throw new Error('adaptador roto')
    if (this.behavior === 'fail') return err({ type: 'unavailable' })
    return ok(this.services)
  }
}

const service = (category: ServiceCategory, id: string = category): Service => ({
  id,
  category,
  title: id,
  description: '',
})

const categories = (r: Result<readonly Service[], PortfolioReadError>) =>
  r.ok ? r.value.map((s) => s.category) : r

describe('GetServices', () => {
  it.each<Locale>(['es', 'en'])('pide los servicios en el idioma "%s"', async (locale) => {
    const repo = new FakeServiceRepository([service('custom')])

    await new GetServices({ services: repo }).execute({ locale })

    expect(repo.requestedLocales).toEqual([locale])
  })

  it('ordena: software a la medida (paraguas), ERP, IoT, logística y operaciones', async () => {
    const repo = new FakeServiceRepository([
      service('operations'),
      service('iot'),
      service('custom'),
      service('erp'),
    ])

    const result = await new GetServices({ services: repo }).execute({ locale: 'es' })

    expect(categories(result)).toEqual(['custom', 'erp', 'iot', 'operations'])
  })

  it('el primero es el servicio paraguas', async () => {
    const repo = new FakeServiceRepository([service('erp'), service('custom')])

    const result = await new GetServices({ services: repo }).execute({ locale: 'es' })

    expect(result.ok && result.value[0] && isPrimaryService(result.value[0])).toBe(true)
  })

  it('el dominio define exactamente las cuatro categorías, en ese orden', () => {
    expect(SERVICE_CATEGORIES).toEqual(['custom', 'erp', 'iot', 'operations'])
  })

  it('conserva el orden del repositorio entre servicios de la misma categoría', async () => {
    const repo = new FakeServiceRepository([
      service('iot', 'iot-b'),
      service('custom'),
      service('iot', 'iot-a'),
    ])

    const result = await new GetServices({ services: repo }).execute({ locale: 'es' })

    expect(result.ok && result.value.map((s) => s.id)).toEqual(['custom', 'iot-b', 'iot-a'])
  })

  it('no muta la lista que devolvió el repositorio', async () => {
    const original = [service('operations'), service('custom')]

    await new GetServices({ services: new FakeServiceRepository(original) }).execute({ locale: 'es' })

    expect(original.map((s) => s.category)).toEqual(['operations', 'custom'])
  })

  it('propaga el error del puerto', async () => {
    const repo = new FakeServiceRepository([], 'fail')

    const result = await new GetServices({ services: repo }).execute({ locale: 'es' })

    expect(result).toEqual({ ok: false, error: { type: 'unavailable' } })
  })

  it('convierte una excepción del adaptador en "unavailable" sin lanzar', async () => {
    const useCase = new GetServices({ services: new FakeServiceRepository([], 'throw') })

    await expect(useCase.execute({ locale: 'es' })).resolves.toEqual({
      ok: false,
      error: { type: 'unavailable' },
    })
  })
})
