import type { Locale } from '@/shared/domain/locale'
import { err, ok, type Result } from '@/shared/domain/result'

/*
 * Dominio de contacto: reglas de un mensaje válido. TypeScript puro, sin React ni E/S.
 */

export const CONTACT_LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 }, // RFC 5321
  message: { min: 10, max: 5000 },
} as const

// ── Objetos de valor (branded types: solo se obtienen validando) ─────────
declare const brand: unique symbol
type Brand<T, B extends string> = T & { readonly [brand]: B }

export type PersonName = Brand<string, 'PersonName'>
export type EmailAddress = Brand<string, 'EmailAddress'>
export type MessageBody = Brand<string, 'MessageBody'>

// ── Errores ──────────────────────────────────────────────────────────────
export type ContactField = 'name' | 'email' | 'message'
export type ContactFieldErrorCode = 'required' | 'too_short' | 'too_long' | 'invalid_format'

export type ContactFieldError = {
  readonly field: ContactField
  readonly code: ContactFieldErrorCode
}

export type ContactValidationError = {
  readonly type: 'validation'
  readonly issues: readonly ContactFieldError[]
}

// ── Fábricas de objetos de valor ─────────────────────────────────────────
const collapseSpaces = (s: string) => s.trim().replace(/\s+/g, ' ')

export function createPersonName(raw: string): Result<PersonName, ContactFieldError> {
  const value = collapseSpaces(raw)
  if (value.length === 0) return err({ field: 'name', code: 'required' })
  if (value.length < CONTACT_LIMITS.name.min) return err({ field: 'name', code: 'too_short' })
  if (value.length > CONTACT_LIMITS.name.max) return err({ field: 'name', code: 'too_long' })
  return ok(value as PersonName)
}

// Validación pragmática: local@dominio.tld, sin espacios. La verificación real es la entrega.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/

export function createEmailAddress(raw: string): Result<EmailAddress, ContactFieldError> {
  const value = raw.trim()
  if (value.length === 0) return err({ field: 'email', code: 'required' })
  if (value.length > CONTACT_LIMITS.email.max) return err({ field: 'email', code: 'too_long' })
  if (!EMAIL_PATTERN.test(value)) return err({ field: 'email', code: 'invalid_format' })
  return ok(value as EmailAddress)
}

export function createMessageBody(raw: string): Result<MessageBody, ContactFieldError> {
  const value = raw.trim()
  if (value.length === 0) return err({ field: 'message', code: 'required' })
  if (value.length < CONTACT_LIMITS.message.min) return err({ field: 'message', code: 'too_short' })
  if (value.length > CONTACT_LIMITS.message.max) return err({ field: 'message', code: 'too_long' })
  return ok(value as MessageBody)
}

// ── Entidad ──────────────────────────────────────────────────────────────
export type ContactMessage = {
  readonly name: PersonName
  readonly email: EmailAddress
  readonly body: MessageBody
  /** Idioma en el que escribió el visitante, para responder en el mismo. */
  readonly locale: Locale
  readonly createdAt: Date
}

export type ContactMessageDraft = {
  readonly name: string
  readonly email: string
  readonly message: string
  readonly locale: Locale
}

/**
 * Crea un mensaje válido o devuelve TODOS los errores de campo a la vez,
 * para que el formulario los muestre juntos.
 */
export function createContactMessage(
  draft: ContactMessageDraft,
  createdAt: Date,
): Result<ContactMessage, ContactValidationError> {
  const name = createPersonName(draft.name)
  const email = createEmailAddress(draft.email)
  const body = createMessageBody(draft.message)

  const issues: ContactFieldError[] = []
  if (!name.ok) issues.push(name.error)
  if (!email.ok) issues.push(email.error)
  if (!body.ok) issues.push(body.error)

  if (!name.ok || !email.ok || !body.ok) {
    return err({ type: 'validation', issues })
  }

  return ok({
    name: name.value,
    email: email.value,
    body: body.value,
    locale: draft.locale,
    createdAt,
  })
}
