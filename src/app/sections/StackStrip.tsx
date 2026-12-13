import { siteCopy } from '@/app/site.i18n'
import { useTranslations } from '@/shared/presentation/i18n/locale'
import styles from './sections.module.css'

/** Franja con las tecnologías de trabajo. Contenido fijo: no hay caso de uso que justificar. */
export function StackStrip() {
  const t = useTranslations(siteCopy).stack

  return (
    <section className={styles.stack} aria-labelledby="stack-title">
      <div className={styles.stackInner}>
        <h2 id="stack-title" className={styles.stackLabel}>
          {t.label}
        </h2>
        <ul className={styles.stackList}>
          {t.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
