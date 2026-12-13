import type {
  ContactDeliveryError,
  ContactMessageSender,
} from '@/contact/application/ports/contactMessageSender'
import { err, type Result } from '@/shared/domain/result'

/**
 * Adaptador de seguridad para producción sin endpoint configurado:
 * falla de forma explícita en vez de fingir que el mensaje se envió.
 */
export class UnconfiguredContactMessageSender implements ContactMessageSender {
  async send(): Promise<Result<void, ContactDeliveryError>> {
    console.error('[contact] VITE_CONTACT_ENDPOINT no está configurado; el mensaje no se envió.')
    return err({ type: 'delivery', reason: 'unavailable' })
  }
}
