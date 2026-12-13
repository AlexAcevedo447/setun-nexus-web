import { describe, expect, it } from 'vitest'
import {
  SendContactMessage,
  type SendContactMessageCommand,
} from '@/contact/application/sendContactMessage'
import type {
  ContactDeliveryError,
  ContactDeliveryFailure,
  ContactMessageSender,
} from '@/contact/application/ports/contactMessageSender'
import type { ContactMessage } from '@/contact/domain/contactMessage'
import type { Clock } from '@/shared/application/clock'
import { err, okVoid, type Result } from '@/shared/domain/result'

// ── Dobles de prueba de los puertos ──────────────────────────────────────
class FakeSender implements ContactMessageSender {
  readonly sent: ContactMessage[] = []
  private result: Result<void, ContactDeliveryError> = okVoid()
  private throws = false

  failWith(reason: ContactDeliveryFailure) {
    this.result = err({ type: 'delivery', reason })
  }
  throwOnSend() {
    this.throws = true
  }

  async send(message: ContactMessage) {
    if (this.throws) throw new Error('adaptador roto')
    this.sent.push(message)
    return this.result
  }
}

const NOW = new Date('2026-12-12T10:00:00.000Z')
const fixedClock: Clock = { now: () => NOW }

function setup() {
  const sender = new FakeSender()
  const useCase = new SendContactMessage({ sender, clock: fixedClock })
  return { sender, useCase }
}

const valid: SendContactMessageCommand = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  message: 'Quiero construir un ERP para mi empresa.',
  locale: 'es',
}

// ── Casos ────────────────────────────────────────────────────────────────
describe('SendContactMessage', () => {
  describe('con datos válidos', () => {
    it('entrega el mensaje una sola vez y devuelve Ok', async () => {
      const { sender, useCase } = setup()

      const result = await useCase.execute(valid)

      expect(result.ok).toBe(true)
      expect(sender.sent).toHaveLength(1)
    })

    it('normaliza los datos y sella la fecha con el reloj inyectado', async () => {
      const { sender, useCase } = setup()

      await useCase.execute({
        name: '   Ada    Lovelace  ',
        email: '  ada@example.com ',
        message: '  Quiero construir un ERP para mi empresa.  ',
        locale: 'en',
      })

      expect(sender.sent[0]).toEqual({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        body: 'Quiero construir un ERP para mi empresa.',
        locale: 'en',
        createdAt: NOW,
      })
    })
  })

  describe('con datos inválidos', () => {
    it('devuelve todos los errores de campo a la vez y no entrega nada', async () => {
      const { sender, useCase } = setup()

      const result = await useCase.execute({ name: '', email: '', message: '', locale: 'es' })

      expect(result).toEqual({
        ok: false,
        error: {
          type: 'validation',
          issues: [
            { field: 'name', code: 'required' },
            { field: 'email', code: 'required' },
            { field: 'message', code: 'required' },
          ],
        },
      })
      expect(sender.sent).toHaveLength(0)
    })

    it.each([
      [{ name: 'A' }, { field: 'name', code: 'too_short' }],
      [{ name: 'x'.repeat(101) }, { field: 'name', code: 'too_long' }],
      [{ email: 'ada@' }, { field: 'email', code: 'invalid_format' }],
      [{ email: 'ada at example.com' }, { field: 'email', code: 'invalid_format' }],
      [{ message: 'Hola' }, { field: 'message', code: 'too_short' }],
      [{ message: 'x'.repeat(5001) }, { field: 'message', code: 'too_long' }],
    ] as const)('rechaza %o con %o', async (override, issue) => {
      const { sender, useCase } = setup()

      const result = await useCase.execute({ ...valid, ...override })

      expect(result).toEqual({ ok: false, error: { type: 'validation', issues: [issue] } })
      expect(sender.sent).toHaveLength(0)
    })
  })

  describe('protección antispam (honeypot)', () => {
    it('si el campo trampa trae contenido, responde Ok sin entregar nada', async () => {
      const { sender, useCase } = setup()

      const result = await useCase.execute({ ...valid, honeypot: 'https://spam.example' })

      expect(result.ok).toBe(true)
      expect(sender.sent).toHaveLength(0)
    })

    it('descarta el bot aunque el resto de datos sea inválido (no le da pistas)', async () => {
      const { useCase } = setup()

      const result = await useCase.execute({
        name: '',
        email: '',
        message: '',
        locale: 'es',
        honeypot: 'bot',
      })

      expect(result.ok).toBe(true)
    })

    it('un honeypot con solo espacios cuenta como vacío y el mensaje se entrega', async () => {
      const { sender, useCase } = setup()

      await useCase.execute({ ...valid, honeypot: '   ' })

      expect(sender.sent).toHaveLength(1)
    })
  })

  describe('fallos de entrega', () => {
    it.each<ContactDeliveryFailure>(['network', 'rate_limited', 'rejected', 'unavailable', 'unknown'])(
      'propaga el motivo "%s" del puerto',
      async (reason) => {
        const { sender, useCase } = setup()
        sender.failWith(reason)

        const result = await useCase.execute(valid)

        expect(result).toEqual({ ok: false, error: { type: 'delivery', reason } })
      },
    )

    it('convierte una excepción del adaptador en un error "unknown" sin lanzar', async () => {
      const { sender, useCase } = setup()
      sender.throwOnSend()

      await expect(useCase.execute(valid)).resolves.toEqual({
        ok: false,
        error: { type: 'delivery', reason: 'unknown' },
      })
    })
  })
})
