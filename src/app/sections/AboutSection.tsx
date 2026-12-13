import { SOCIAL_LINKS } from '@/app/site.config'
import { siteCopy } from '@/app/site.i18n'
import { useTranslations } from '@/shared/presentation/i18n/locale'
import { SECTION_IDS } from '@/shared/presentation/navigation/sections'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import styles from './sections.module.css'

export function AboutSection() {
  const t = useTranslations(siteCopy).about

  return (
    <section id={SECTION_IDS.about} className={styles.about} aria-labelledby="about-title">
      <div className={styles.aboutInner}>
        <SectionHeading id="about-title" index="03" label={t.label} title={t.title} />
        <div className={styles.aboutBody}>
          {t.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <ul className={styles.facts}>
            {t.facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
          {SOCIAL_LINKS.linkedin && (
            <p>
              <a className={styles.aboutLink} href={SOCIAL_LINKS.linkedin} rel="me noopener">
                {t.linkedin}
              </a>
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
