import { useEffect } from 'react'
import { Link, Outlet } from 'react-router'
import { absoluteUrl, PAGE_META } from '@/app/seo'
import { CONTACT_EMAIL, PROFESSIONAL_NAME, SOCIAL_LINKS } from '@/app/site.config'
import { siteCopy } from '@/app/site.i18n'
import type { Locale } from '@/shared/domain/locale'
import { LanguageSwitch } from '@/shared/presentation/i18n/LanguageSwitch'
import { useLocale } from '@/shared/presentation/i18n/locale'
import { SECTION_IDS, sectionHref, type SectionKey } from '@/shared/presentation/navigation/sections'
import { Logo } from '@/shared/ui/Logo'
import styles from './SiteLayout.module.css'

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

  // El HTML prerenderizado ya trae lang, título, descripción y canonical de su idioma.
  // Al cambiar de idioma sin recargar, se actualizan para que la pestaña y el DOM no mientan.
  useEffect(() => {
    const page = PAGE_META[locale]
    document.documentElement.lang = locale
    document.title = page.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.description)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', absoluteUrl(page.path))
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
          {/* El HTML se genera en el build: si el año cambió desde entonces, manda el del visitante. */}
          <p className={styles.wordmark} suppressHydrationWarning>
            © {YEAR} SETUN NEXUS · {PROFESSIONAL_NAME}
          </p>
          <p>{t.footer.tagline}</p>
          <p>{t.footer.focus}</p>
          <nav aria-label={t.footer.linksLabel}>
            <ul className={styles.footerLinks}>
              {CONTACT_EMAIL && (
                <li>
                  <a className={styles.footerLink} href={`mailto:${CONTACT_EMAIL}`}>
                    <span className="visually-hidden">{t.footer.emailLabel}: </span>
                    {CONTACT_EMAIL}
                  </a>
                </li>
              )}
              {SOCIAL_LINKS.linkedin && (
                <li>
                  <a className={styles.footerLink} href={SOCIAL_LINKS.linkedin} rel="me noopener">
                    LinkedIn
                  </a>
                </li>
              )}
              {SOCIAL_LINKS.github && (
                <li>
                  <a className={styles.footerLink} href={SOCIAL_LINKS.github} rel="me noopener">
                    GitHub
                  </a>
                </li>
              )}
            </ul>
          </nav>
        </div>
      </footer>
    </>
  )
}
