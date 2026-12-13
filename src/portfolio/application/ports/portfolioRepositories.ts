import type { Project } from '@/portfolio/domain/project'
import type { Service } from '@/portfolio/domain/service'
import type { Locale } from '@/shared/domain/locale'
import type { Result } from '@/shared/domain/result'

/** Fallo al leer el contenido del portafolio (p. ej. un CMS caído en el futuro). */
export type PortfolioReadError = { readonly type: 'unavailable' }

/*
 * Puertos de salida: de dónde sale el contenido del portafolio.
 * Contrato: no lanzan excepciones; los fallos esperables se devuelven como Result.
 * Son asíncronos aunque el adaptador actual sea estático, para que cambiarlo por un
 * CMS o una API no toque ni los casos de uso ni la presentación.
 */

export interface ServiceRepository {
  findAll(locale: Locale): Promise<Result<readonly Service[], PortfolioReadError>>
}

export interface ProjectRepository {
  findAll(locale: Locale): Promise<Result<readonly Project[], PortfolioReadError>>
}
