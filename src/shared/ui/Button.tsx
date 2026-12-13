import type { ButtonHTMLAttributes } from 'react'
import styles from './Button.module.css'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /**
   * primary: escarlata. Reservado para la acción principal de cada vista (regla 60·30·10).
   * secondary: contorno, para acciones de apoyo.
   */
  variant?: 'primary' | 'secondary'
  /** Muestra estado de carga y bloquea el botón. */
  busy?: boolean
}

export function Button({
  variant = 'primary',
  busy = false,
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      className={[styles.button, styles[variant], className].filter(Boolean).join(' ')}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
    >
      {children}
    </button>
  )
}
