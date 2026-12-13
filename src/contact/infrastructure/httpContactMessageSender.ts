import type { ContactMessage } from '@/contact/domain/contactMessage'
import type {
  ContactDeliveryError,
  ContactDeliveryFailure,
  ContactMessageSender,
} from '@/contact/application/ports/contactMessageSender'
import { err, okVoid, type Result } from '@/shared/domain/result'

/** Formato de transporte. Se define aquí para que el dominio no dependa de él. */
export type ContactMessageDto = {
  name: string
  email: string
  message: string
  locale: string
  sentAt: string // ISO 8601
}

export const toDto = (m: ContactMessage): ContactMessageDto => ({
  name: m.name,
  email: m.email,
  message: m.body,
  locale: m.locale,
  sentAt: m.createdAt.toISOString(),
})

type FetchFn = (input: string, init: RequestInit) => Promise<Response>

/** Adaptador: envía el mensaje como JSON por HTTP POST. */
export class HttpContactMessageSender implements ContactMessageSender {
  private readonly endpoint: string
  private readonly fetchFn: FetchFn
  private readonly timeoutMs: number

  constructor(options: { endpoint: string; fetchFn?: FetchFn; timeoutMs?: number }) {
    this.endpoint = options.endpoint
    // Enlazado a globalThis: fetch desacoplado de window lanza "Illegal invocation".
    this.fetchFn = options.fetchFn ?? ((input, init) => globalThis.fetch(input, init))
    this.timeoutMs = options.timeoutMs ?? 10_000
  }

  async send(message: ContactMessage): Promise<Result<void, ContactDeliveryError>> {
    let response: Response
    try {
      response = await this.fetchFn(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(toDto(message)),
        signal: AbortSignal.timeout(this.timeoutMs),
      })
    } catch {
      // Sin conexión, DNS, CORS o timeout.
      return failure('network')
    }

    if (response.ok) return okVoid()
    return failure(reasonForStatus(response.status))
  }
}

function reasonForStatus(status: number): ContactDeliveryFailure {
  if (status === 429) return 'rate_limited'
  if (status >= 500) return 'network'
  if (status >= 400) return 'rejected'
  return 'unknown'
}

const failure = (reason: ContactDeliveryFailure) => err({ type: 'delivery', reason } as const)
