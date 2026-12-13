import { useCallback, useEffect, useState } from 'react'
import type { PortfolioReadError } from '@/portfolio/application/ports/portfolioRepositories'
import type { Project } from '@/portfolio/domain/project'
import type { Service } from '@/portfolio/domain/service'
import { PortfolioDependencies } from '@/portfolio/presentation/portfolioDependencies'
import type { Locale } from '@/shared/domain/locale'
import type { Result } from '@/shared/domain/result'
import { useLocale } from '@/shared/presentation/i18n/locale'

export type LoadState<T> =
  | { readonly kind: 'loading' }
  | { readonly kind: 'ready'; readonly value: T }
  | { readonly kind: 'failed' }

/**
 * Ejecuta una consulta por idioma y expone su estado. Al cambiar de idioma vuelve a
 * consultar; una respuesta que llega tarde (de un idioma anterior) se descarta.
 */
function useLocalizedQuery<T>(
  query: (locale: Locale) => Promise<Result<T, PortfolioReadError>>,
): LoadState<T> {
  const locale = useLocale()
  const [state, setState] = useState<{ locale: Locale; load: LoadState<T> } | null>(null)

  useEffect(() => {
    let current = true
    void query(locale).then((result) => {
      if (!current) return
      setState({ locale, load: result.ok ? { kind: 'ready', value: result.value } : { kind: 'failed' } })
    })
    return () => {
      current = false
    }
  }, [query, locale])

  // Mientras llega la respuesta del idioma nuevo no se muestran datos del anterior.
  return state && state.locale === locale ? state.load : { kind: 'loading' }
}

export function useServices(): LoadState<readonly Service[]> {
  const { getServices } = PortfolioDependencies.use()
  return useLocalizedQuery(useCallback((locale: Locale) => getServices.execute({ locale }), [getServices]))
}

export function useProjects(): LoadState<readonly Project[]> {
  const { getProjects } = PortfolioDependencies.use()
  return useLocalizedQuery(useCallback((locale: Locale) => getProjects.execute({ locale }), [getProjects]))
}
