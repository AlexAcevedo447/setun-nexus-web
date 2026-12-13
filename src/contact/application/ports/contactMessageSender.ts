import type { ContactMessage } from '@/contact/domain/contactMessage'
import type { Result } from '@/shared/domain/result'

export type ContactDeliveryFailure =
  | 'network' // sin conexión, timeout o servidor caído (5xx)
  | 'rate_limited' // demasiados envíos (429)
  | 'rejected' // el servicio rechazó el mensaje (4xx)
  | 'unavailable' // el canal de envío no está configurado
  | 'unknown'

export type ContactDeliveryError = {
  readonly type: 'delivery'
  readonly reason: ContactDeliveryFailure
}

/**
 * Puerto de salida: entrega un mensaje de contacto válido a su destino.
 * Contrato: no lanza excepciones; los fallos esperables se devuelven como Result.
 */
export interface ContactMessageSender {
  send(message: ContactMessage): Promise<Result<void, ContactDeliveryError>>
}
