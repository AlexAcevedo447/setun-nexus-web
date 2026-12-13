import type {
  PortfolioReadError,
  ServiceRepository,
} from '@/portfolio/application/ports/portfolioRepositories'
import { byServiceCategory, type Service } from '@/portfolio/domain/service'
import type { Locale } from '@/shared/domain/locale'
import { err, map, type Result } from '@/shared/domain/result'

export type GetServicesQuery = { readonly locale: Locale }

/**
 * Caso de uso: listar los servicios en el idioma del visitante.
 * Los ordena por categoría según el dominio (primero el servicio paraguas, después las
 * especialidades), sin depender del orden en que los guarde el repositorio.
 */
export class GetServices {
  private readonly services: ServiceRepository

  constructor(deps: { services: ServiceRepository }) {
    this.services = deps.services
  }

  async execute(query: GetServicesQuery): Promise<Result<readonly Service[], PortfolioReadError>> {
    try {
      const result = await this.services.findAll(query.locale)
      // toSorted es estable y no muta lo que devolvió el repositorio.
      return map(result, (services) => services.toSorted(byServiceCategory))
    } catch {
      // Un adaptador que rompe el contrato no debe tumbar la interfaz.
      return err({ type: 'unavailable' })
    }
  }
}
