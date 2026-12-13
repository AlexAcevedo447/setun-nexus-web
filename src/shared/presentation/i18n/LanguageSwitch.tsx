import { Link, useLocation } from 'react-router'
import type { Locale } from '@/shared/domain/locale'
import { localeFromPath, localizePath } from '@/shared/presentation/i18n/locale'
import styles from './LanguageSwitch.module.css'

/** Nombre de cada idioma escrito en ese mismo idioma. */
const NATIVE_NAME: Record<Locale, string> = { es: 'Español', en: 'English' }
const SHORT: Record<Locale, string> = { es: 'ES', en: 'EN' }

/** Enlace a la misma página en el otro idioma. Pensado para fondo marino. */
export function LanguageSwitch() {
  const { pathname, hash } = useLocation()
  const current = localeFromPath(pathname)
  const target: Locale = current === 'es' ? 'en' : 'es'

  return (
    <Link
      to={localizePath(pathname, target) + hash}
      lang={target}
      hrefLang={target}
      className={styles.link}
    >
      {/* Nombre accesible "EN · English": incluye el texto visible (WCAG 2.5.3, control por voz). */}
      {SHORT[target]}
      <span className="visually-hidden"> · {NATIVE_NAME[target]}</span>
    </Link>
  )
}
