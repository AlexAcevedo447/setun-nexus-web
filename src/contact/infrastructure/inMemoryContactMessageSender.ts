import type { ContactMessage } from '@/contact/domain/contactMessage'
import type {
  ContactDeliveryError,
  ContactMessageSender,
} from '@/contact/application/ports/contactMessageSender'
import { okVoid, type Result } from '@/shared/domain/result'

/** Adaptador para desarrollo: guarda los mensajes en memoria y los muestra en consola. */
export class InMemoryContactMessageSender implements ContactMessageSender {
  readonly sent: ContactMessage[] = []

  async send(message: ContactMessage): Promise<Result<void, ContactDeliveryError>> {
    this.sent.push(message)
    console.info('[contact] Mensaje recibido (en memoria, no se envió a ningún sitio):', message)
    return okVoid()
  }
}
