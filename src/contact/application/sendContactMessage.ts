import {
  createContactMessage,
  type ContactValidationError,
} from '@/contact/domain/contactMessage'
import type {
  ContactDeliveryError,
  ContactMessageSender,
} from '@/contact/application/ports/contactMessageSender'
import type { Clock } from '@/shared/application/clock'
import type { Locale } from '@/shared/domain/locale'
import { err, okVoid, type Result } from '@/shared/domain/result'

/** Datos tal como llegan del formulario (sin validar). */
export type SendContactMessageCommand = {
  readonly name: string
  readonly email: string
  readonly message: string
  readonly locale: Locale
  /** Campo trampa invisible para humanos. Si trae contenido, es un bot. */
  readonly honeypot?: string
}

export type SendContactMessageError = ContactValidationError | ContactDeliveryError

/**
 * Caso de uso: enviar un mensaje de contacto.
 *  1. Descarta en silencio los envíos de bots (honeypot), respondiendo éxito para no dar pistas.
 *  2. Valida con las reglas del dominio.
 *  3. Entrega por el puerto ContactMessageSender.
 */
export class SendContactMessage {
  private readonly sender: ContactMessageSender
  private readonly clock: Clock

  constructor(deps: { sender: ContactMessageSender; clock: Clock }) {
    this.sender = deps.sender
    this.clock = deps.clock
  }

  async execute(
    command: SendContactMessageCommand,
  ): Promise<Result<void, SendContactMessageError>> {
    if (command.honeypot && command.honeypot.trim() !== '') {
      return okVoid()
    }

    const message = createContactMessage(
      {
        name: command.name,
        email: command.email,
        message: command.message,
        locale: command.locale,
      },
      this.clock.now(),
    )
    if (!message.ok) return message

    try {
      return await this.sender.send(message.value)
    } catch {
      // Un adaptador que rompe el contrato no debe tumbar la interfaz.
      return err({ type: 'delivery', reason: 'unknown' })
    }
  }
}
