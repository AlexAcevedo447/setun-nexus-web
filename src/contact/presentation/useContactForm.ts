import { useRef, useState } from 'react'
import type { ContactDeliveryFailure } from '@/contact/application/ports/contactMessageSender'
import type { ContactField, ContactFieldErrorCode } from '@/contact/domain/contactMessage'
import { ContactDependencies } from '@/contact/presentation/contactDependencies'
import { useLocale } from '@/shared/presentation/i18n/locale'

export type ContactFormValues = Record<ContactField | 'honeypot', string>

export type ContactFormStatus =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success' }
  | { kind: 'failed'; reason: ContactDeliveryFailure }

export type FieldErrors = Partial<Record<ContactField, ContactFieldErrorCode>>

const EMPTY: ContactFormValues = { name: '', email: '', message: '', honeypot: '' }

/** Estado y acciones del formulario de contacto. Delega toda regla al caso de uso. */
export function useContactForm(options: { onInvalid?: (firstInvalid: ContactField) => void } = {}) {
  const { sendContactMessage } = ContactDependencies.use()
  const locale = useLocale()

  const [values, setValues] = useState<ContactFormValues>(EMPTY)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<ContactFormStatus>({ kind: 'idle' })
  const inFlight = useRef(false)

  function change(field: keyof ContactFormValues, value: string) {
    setValues((v) => ({ ...v, [field]: value }))
    if (field !== 'honeypot' && fieldErrors[field]) {
      setFieldErrors(({ [field]: _removed, ...rest }) => rest)
    }
    if (status.kind === 'success' || status.kind === 'failed') setStatus({ kind: 'idle' })
  }

  async function submit() {
    if (inFlight.current) return // evita doble envío
    inFlight.current = true
    setStatus({ kind: 'submitting' })

    const result = await sendContactMessage.execute({ ...values, locale })
    inFlight.current = false

    if (result.ok) {
      setValues(EMPTY)
      setFieldErrors({})
      setStatus({ kind: 'success' })
      return
    }

    if (result.error.type === 'validation') {
      const errors: FieldErrors = {}
      for (const issue of result.error.issues) errors[issue.field] ??= issue.code
      setFieldErrors(errors)
      setStatus({ kind: 'idle' })
      const first = result.error.issues[0]
      if (first) options.onInvalid?.(first.field)
      return
    }

    setStatus({ kind: 'failed', reason: result.error.reason })
  }

  return { values, fieldErrors, status, change, submit }
}
