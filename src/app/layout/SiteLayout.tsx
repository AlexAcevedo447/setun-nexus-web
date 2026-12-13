import { useEffect } from 'react'
import { Link, Outlet } from 'react-router'
import { siteCopy } from '@/app/site.i18n'
import type { Locale } from '@/shared/domain/locale'
import { LanguageSwitch } from '@/shared/presentation/i18n/LanguageSwitch'
import { useLocale } from '@/shared/presentation/i18n/locale'
import { SECTION_IDS, sectionHref, type SectionKey } from '@/shared/presentation/navigation/sections'
import { Logo } from '@/shared/ui/Logo'
import styles from './SiteLayout.module.css'

const TITLE: Record<Locale, string> = {
  es: 'SETUN Nexus · Portafolio',
  en: 'SETUN Nexus · Portfolio',
}

const SKIP: Record<Locale, string> = {
  es: 'Saltar al contenido',
  en: 'Skip to content',
}

/** Año del pie: se calcula una vez al cargar, no en cada render. */
const YEAR = new Date().getFullYear()

const NAV_ORDER = Object.keys(SECTION_IDS) as SectionKey[]

export function SiteLayout() {
  const locale = useLocale()
  const t = siteCopy[locale]

  // El idioma de la ruta se refleja en <html lang> y en el título de la pestaña.
  useEffect(() => {
    document.documentElement.lang = locale
    document.title = TITLE[locale]
  }, [locale])

  return (
    <>
      <a href="#main" className={styles.skipLink}>
        {SKIP[locale]}
      </a>
      <header className={styles.header}>
        <div className={styles.inner}>
          <Link to={locale === 'en' ? '/en' : '/'} className={styles.brand}>
            <Logo variant="horizontal" tone="on-dark" height={60} />
          </Link>
          <nav className={styles.nav} aria-label={t.nav.label}>
            <ul className={styles.navList}>
              {NAV_ORDER.map((key) => (
                <li key={key}>
                  <a href={sectionHref(key)} className={styles.navLink}>
                    {t.nav.links[key]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.language}>
            <LanguageSwitch />
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.wordmark}>© {YEAR} SETUN NEXUS</p>
          <p>{t.footer.tagline}</p>
          <p>{t.footer.focus}</p>
        </div>
      </footer>
    </>
  )
}
