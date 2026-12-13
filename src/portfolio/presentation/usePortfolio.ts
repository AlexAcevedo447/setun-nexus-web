import { useCallback, useEffect, useRef, useState } from 'react'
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

type Preloaded<T> = { readonly locale: Locale; readonly value: T }

/**
 * Ejecuta una consulta por idioma y expone su estado. Al cambiar de idioma vuelve a
 * consultar; una respuesta que llega tarde (de un idioma anterior) se descarta.
 * Si hay datos precargados para el idioma inicial, arranca con ellos (mismo HTML que el
 * prerender) y se salta esa primera consulta.
 */
function useLocalizedQuery<T>(
  query: (locale: Locale) => Promise<Result<T, PortfolioReadError>>,
  preloaded: Preloaded<T> | undefined,
): LoadState<T> {
  const locale = useLocale()
  const [state, setState] = useState<{ locale: Locale; load: LoadState<T> } | null>(() =>
    preloaded ? { locale: preloaded.locale, load: { kind: 'ready', value: preloaded.value } } : null,
  )
  const skipQueryFor = useRef<Locale | undefined>(preloaded?.locale)

  useEffect(() => {
    if (skipQueryFor.current === locale) {
      skipQueryFor.current = undefined
      return
    }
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
  const { getServices, preloaded } = PortfolioDependencies.use()
  return useLocalizedQuery(
    useCallback((locale: Locale) => getServices.execute({ locale }), [getServices]),
    preloaded && { locale: preloaded.locale, value: preloaded.services },
  )
}

export function useProjects(): LoadState<readonly Project[]> {
  const { getProjects, preloaded } = PortfolioDependencies.use()
  return useLocalizedQuery(
    useCallback((locale: Locale) => getProjects.execute({ locale }), [getProjects]),
    preloaded && { locale: preloaded.locale, value: preloaded.projects },
  )
}
