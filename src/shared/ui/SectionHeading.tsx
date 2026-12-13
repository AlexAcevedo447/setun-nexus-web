import styles from './SectionHeading.module.css'

type SectionHeadingProps = {
  /** id del <h2>, para enlazarlo con aria-labelledby desde la <section>. */
  id: string
  /** Número de la sección en la página: "01", "02"… */
  index: string
  /** Rótulo corto en versales: "Servicios". */
  label: string
  title: string
}

/** Encabezado de sección del prototipo: "01 / SERVICIOS" + título. Pensado para fondo marino. */
export function SectionHeading({ id, index, label, title }: SectionHeadingProps) {
  return (
    <header className={styles.heading}>
      <p className={styles.label}>
        {index} / {label}
      </p>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
    </header>
  )
}
