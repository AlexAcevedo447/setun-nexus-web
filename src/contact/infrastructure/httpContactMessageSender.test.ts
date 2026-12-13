import { describe, expect, it } from 'vitest'
import { createContactMessage, type ContactMessage } from '@/contact/domain/contactMessage'
import { HttpContactMessageSender } from '@/contact/infrastructure/httpContactMessageSender'

function message(): ContactMessage {
  const r = createContactMessage(
    { name: 'Ada', email: 'ada@example.com', message: 'Hola, quiero hablar.', locale: 'en' },
    new Date('2026-12-12T10:00:00.000Z'),
  )
  if (!r.ok) throw new Error('fixture inválido')
  return r.value
}

function senderReturning(response: Response | Error) {
  const calls: { url: string; init: RequestInit }[] = []
  const sender = new HttpContactMessageSender({
    endpoint: 'https://api.example/contact',
    fetchFn: async (url, init) => {
      calls.push({ url, init })
      if (response instanceof Error) throw response
      return response
    },
  })
  return { sender, calls }
}

describe('HttpContactMessageSender', () => {
  it('hace POST JSON al endpoint con el formato de transporte acordado', async () => {
    const { sender, calls } = senderReturning(new Response(null, { status: 204 }))

    const result = await sender.send(message())

    expect(result.ok).toBe(true)
    expect(calls[0]?.url).toBe('https://api.example/contact')
    expect(calls[0]?.init.method).toBe('POST')
    expect(JSON.parse(String(calls[0]?.init.body))).toEqual({
      name: 'Ada',
      email: 'ada@example.com',
      message: 'Hola, quiero hablar.',
      locale: 'en',
      sentAt: '2026-12-12T10:00:00.000Z',
    })
  })

  it.each([
    [429, 'rate_limited'],
    [400, 'rejected'],
    [422, 'rejected'],
    [500, 'network'],
    [503, 'network'],
  ] as const)('traduce HTTP %i a "%s"', async (status, reason) => {
    const { sender } = senderReturning(new Response(null, { status }))

    expect(await sender.send(message())).toEqual({ ok: false, error: { type: 'delivery', reason } })
  })

  it('traduce un fallo de red (fetch rechaza) a "network" sin lanzar', async () => {
    const { sender } = senderReturning(new TypeError('Failed to fetch'))

    expect(await sender.send(message())).toEqual({
      ok: false,
      error: { type: 'delivery', reason: 'network' },
    })
  })
})
