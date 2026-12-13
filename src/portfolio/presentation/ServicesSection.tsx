import { isPrimaryService } from '@/portfolio/domain/service'
import { portfolioCopy } from '@/portfolio/presentation/portfolio.i18n'
import { ServiceIcon } from '@/portfolio/presentation/ServiceIcon'
import { useServices } from '@/portfolio/presentation/usePortfolio'
import { useTranslations } from '@/shared/presentation/i18n/locale'
import { SECTION_IDS } from '@/shared/presentation/navigation/sections'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import styles from './portfolio.module.css'

export function ServicesSection() {
  const t = useTranslations(portfolioCopy)
  const services = useServices()

  return (
    <section id={SECTION_IDS.services} className={styles.section} aria-labelledby="services-title">
      <div className={styles.inner}>
        <SectionHeading id="services-title" index="01" label={t.services.label} title={t.services.title} />

        {services.kind === 'failed' && <p role="alert" className={styles.notice}>{t.failed}</p>}
        {services.kind === 'loading' && <p className="visually-hidden">{t.loading}</p>}
        {services.kind === 'ready' && (
          <ul className={styles.serviceGrid}>
            {services.value.map((service) => (
              <li
                key={service.id}
                className={isPrimaryService(service) ? `${styles.card} ${styles.primaryCard}` : styles.card}
              >
                <span className={styles.icon}>
                  <ServiceIcon category={service.category} size={isPrimaryService(service) ? 56 : 40} />
                </span>
                <h3 className={styles.cardTitle}>{service.title}</h3>
                <p className={styles.cardText}>{service.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
