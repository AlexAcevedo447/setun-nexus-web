import { siteCopy } from '@/app/site.i18n'
import { useTranslations } from '@/shared/presentation/i18n/locale'
import { sectionHref } from '@/shared/presentation/navigation/sections'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { ColdRoomPanel } from '@/telemetry/presentation/ColdRoomPanel'
import styles from './sections.module.css'

/**
 * Hero: propuesta de valor + panel en vivo del módulo de telemetría.
 * Vive en src/app porque compone piezas de distintos módulos; ningún módulo puede
 * importar a otro, solo el composition root.
 */
export function HeroSection() {
  const t = useTranslations(siteCopy).hero

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowRule} aria-hidden="true" />
            {t.eyebrow}
          </p>
          <h1 id="hero-title" className={styles.heroTitle}>
            {t.title}
          </h1>
          <p className={styles.heroBody}>{t.body}</p>
          <div className={styles.heroActions}>
            <ButtonLink href={sectionHref('contact')}>{t.primary}</ButtonLink>
            <ButtonLink href={sectionHref('projects')} variant="secondary-inverse">
              {t.secondary}
            </ButtonLink>
          </div>
        </div>
        <ColdRoomPanel />
      </div>
    </section>
  )
}
