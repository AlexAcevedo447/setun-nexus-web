import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'
import styles from './Field.module.css'

type BaseProps = {
  id: string
  label: string
  /** Mensaje de error ya traducido. Si existe, el campo se marca como inválido. */
  error?: string | undefined
  hint?: string
}

type InputFieldProps = BaseProps & { multiline?: false } & InputHTMLAttributes<HTMLInputElement>
type TextareaFieldProps = BaseProps & { multiline: true } & TextareaHTMLAttributes<HTMLTextAreaElement>

/**
 * Campo de formulario accesible: etiqueta visible, pista opcional y error con ícono + texto
 * (nunca solo color), enlazados con aria-describedby.
 */
export function Field(props: InputFieldProps | TextareaFieldProps) {
  const { id, label, error, hint } = props
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  const common = {
    id,
    className: styles.control,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  } as const

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {props.multiline ? (
        <textarea {...omitBase(props)} {...common} />
      ) : (
        <input {...omitBase(props)} {...common} />
      )}
      {error && (
        <p id={errorId} className={styles.error}>
          <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16">
            <circle cx="10" cy="10" r="10" fill="currentColor" />
            <path d="M10 5v6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="10" cy="14.5" r="1.3" fill="#fff" />
          </svg>
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}

/** Quita las props propias del componente antes de pasarlas al elemento nativo. */
function omitBase<P extends BaseProps & { multiline?: boolean }>(props: P) {
  const { id: _id, label: _label, error: _error, hint: _hint, multiline: _multiline, ...rest } = props
  return rest
}
