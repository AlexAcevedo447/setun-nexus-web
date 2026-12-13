import { useLocation } from 'react-router'
import { DEFAULT_LOCALE, type Locale } from '@/shared/domain/locale'

/** Prefijo de ruta de cada idioma. El español vive en la raíz. */
const ROUTE_PREFIX: Record<Locale, string> = { es: '', en: '/en' }

/** Deduce el idioma a partir de la ruta: "/en" y "/en/..." son inglés; el resto, español. */
export function localeFromPath(pathname: string): Locale {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : DEFAULT_LOCALE
}

/** Ruta equivalente en otro idioma: ("/en/proyectos", "es") → "/proyectos". */
export function localizePath(pathname: string, target: Locale): string {
  const current = localeFromPath(pathname)
  const bare = pathname.slice(ROUTE_PREFIX[current].length) || '/'
  const prefixed = ROUTE_PREFIX[target] + (bare === '/' ? '' : bare)
  return prefixed || '/'
}

/** Idioma activo según la URL. La ruta es la única fuente de verdad del idioma. */
export function useLocale(): Locale {
  return localeFromPath(useLocation().pathname)
}

/** Diccionario completo por idioma: TypeScript exige que ambos idiomas tengan las mismas claves. */
export type Translations<T> = Record<Locale, T>

/** Devuelve los textos del idioma activo. */
export function useTranslations<T>(dictionary: Translations<T>): T {
  return dictionary[useLocale()]
}
