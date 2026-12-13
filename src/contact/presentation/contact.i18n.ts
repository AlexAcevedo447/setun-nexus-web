import type { ContactDeliveryFailure } from '@/contact/application/ports/contactMessageSender'
import {
  CONTACT_LIMITS as L,
  type ContactField,
  type ContactFieldErrorCode,
} from '@/contact/domain/contactMessage'
import type { Translations } from '@/shared/presentation/i18n/locale'

export type ContactCopy = {
  eyebrow: string
  title: string
  intro: string
  labels: Record<ContactField, string>
  hints: { message: string }
  submit: string
  submitting: string
  success: string
  /** Exhaustivo: cada campo × cada código, en ambos idiomas. */
  fieldErrors: Record<ContactField, Record<ContactFieldErrorCode, string>>
  deliveryErrors: Record<ContactDeliveryFailure, string>
}

export const contactCopy: Translations<ContactCopy> = {
  es: {
    eyebrow: 'Contacto',
    title: 'Hablemos',
    intro: 'Cuéntame qué necesitas construir y te responderé por correo.',
    labels: { name: 'Nombre', email: 'Correo electrónico', message: 'Mensaje' },
    hints: { message: `Entre ${L.message.min} y ${L.message.max} caracteres.` },
    submit: 'Enviar mensaje',
    submitting: 'Enviando…',
    success: '¡Gracias! Tu mensaje llegó. Te responderé pronto a tu correo.',
    fieldErrors: {
      name: {
        required: 'Escribe tu nombre.',
        too_short: `El nombre debe tener al menos ${L.name.min} caracteres.`,
        too_long: `El nombre no puede superar ${L.name.max} caracteres.`,
        invalid_format: 'Revisa el nombre.',
      },
      email: {
        required: 'Escribe tu correo electrónico.',
        too_short: 'El correo es demasiado corto.',
        too_long: 'El correo es demasiado largo.',
        invalid_format: 'Revisa el correo: debe tener el formato nombre@dominio.com.',
      },
      message: {
        required: 'Escribe tu mensaje.',
        too_short: `El mensaje debe tener al menos ${L.message.min} caracteres.`,
        too_long: `El mensaje no puede superar ${L.message.max} caracteres.`,
        invalid_format: 'Revisa el mensaje.',
      },
    },
    deliveryErrors: {
      network: 'No se pudo enviar por un problema de conexión. Revisa tu internet e inténtalo de nuevo.',
      rate_limited: 'Has enviado varios mensajes seguidos. Espera unos minutos e inténtalo de nuevo.',
      rejected: 'El servicio no aceptó el mensaje. Revisa los datos e inténtalo de nuevo.',
      unavailable: 'El formulario no está disponible en este momento. Inténtalo más tarde.',
      unknown: 'Algo salió mal al enviar el mensaje. Inténtalo de nuevo.',
    },
  },
  en: {
    eyebrow: 'Contact',
    title: "Let's talk",
    intro: "Tell me what you need to build and I'll get back to you by email.",
    labels: { name: 'Name', email: 'Email', message: 'Message' },
    hints: { message: `Between ${L.message.min} and ${L.message.max} characters.` },
    submit: 'Send message',
    submitting: 'Sending…',
    success: "Thank you! Your message arrived. I'll reply to your email soon.",
    fieldErrors: {
      name: {
        required: 'Enter your name.',
        too_short: `Your name must be at least ${L.name.min} characters.`,
        too_long: `Your name can't be longer than ${L.name.max} characters.`,
        invalid_format: 'Check your name.',
      },
      email: {
        required: 'Enter your email address.',
        too_short: 'That email is too short.',
        too_long: 'That email is too long.',
        invalid_format: 'Check your email: it should look like name@domain.com.',
      },
      message: {
        required: 'Enter your message.',
        too_short: `Your message must be at least ${L.message.min} characters.`,
        too_long: `Your message can't be longer than ${L.message.max} characters.`,
        invalid_format: 'Check your message.',
      },
    },
    deliveryErrors: {
      network: "The message couldn't be sent because of a connection problem. Check your internet and try again.",
      rate_limited: "You've sent several messages in a row. Wait a few minutes and try again.",
      rejected: "The service didn't accept the message. Check your details and try again.",
      unavailable: "The form isn't available right now. Please try again later.",
      unknown: 'Something went wrong sending your message. Please try again.',
    },
  },
}
