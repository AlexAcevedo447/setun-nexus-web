import type { AnchorHTMLAttributes } from 'react'
import styles from './Button.module.css'

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  /**
   * primary: escarlata, la acción principal de la vista (regla 60·30·10).
   * secondary-inverse: contorno blanco, acción de apoyo sobre fondo marino.
   */
  variant?: 'primary' | 'secondary-inverse'
}

const VARIANT_CLASS = { primary: styles.primary, 'secondary-inverse': styles.secondaryInverse }

/**
 * Enlace con apariencia de botón. Navegar es trabajo de un <a>, no de un <button>:
 * así funciona sin JavaScript, con clic central y con "copiar enlace".
 */
export function ButtonLink({ variant = 'primary', className, children, ...rest }: ButtonLinkProps) {
  return (
    <a {...rest} className={[styles.button, VARIANT_CLASS[variant], className].filter(Boolean).join(' ')}>
      {children}
    </a>
  )
}
