import { describe, expect, it } from 'vitest'
import {
  CONTACT_LIMITS,
  createEmailAddress,
  createMessageBody,
  createPersonName,
} from '@/contact/domain/contactMessage'

describe('Reglas del dominio de contacto (límites exactos)', () => {
  it('nombre: acepta el mínimo y el máximo; rechaza uno menos y uno más', () => {
    const { min, max } = CONTACT_LIMITS.name
    expect(createPersonName('a'.repeat(min)).ok).toBe(true)
    expect(createPersonName('a'.repeat(max)).ok).toBe(true)
    expect(createPersonName('a'.repeat(min - 1))).toMatchObject({ error: { code: 'too_short' } })
    expect(createPersonName('a'.repeat(max + 1))).toMatchObject({ error: { code: 'too_long' } })
  })

  it('nombre: los espacios internos repetidos no cuentan para el mínimo', () => {
    expect(createPersonName(' a   ')).toMatchObject({ error: { code: 'too_short' } })
  })

  it('mensaje: acepta el mínimo y el máximo; rechaza uno menos y uno más', () => {
    const { min, max } = CONTACT_LIMITS.message
    expect(createMessageBody('a'.repeat(min)).ok).toBe(true)
    expect(createMessageBody('a'.repeat(max)).ok).toBe(true)
    expect(createMessageBody('a'.repeat(min - 1))).toMatchObject({ error: { code: 'too_short' } })
    expect(createMessageBody('a'.repeat(max + 1))).toMatchObject({ error: { code: 'too_long' } })
  })

  it.each(['ada@example.com', 'ada.l+web@mail.example.co', 'jhon@dominio.com.co'])(
    'email válido: %s',
    (email) => expect(createEmailAddress(email).ok).toBe(true),
  )

  it.each(['ada', 'ada@', '@example.com', 'ada@example', 'ada@example.c', 'ada@@example.com', 'a da@example.com'])(
    'email inválido: %s',
    (email) => expect(createEmailAddress(email)).toMatchObject({ error: { code: 'invalid_format' } }),
  )

  it('email: rechaza más de 254 caracteres', () => {
    const email = `${'a'.repeat(250)}@x.co`
    expect(createEmailAddress(email)).toMatchObject({ error: { code: 'too_long' } })
  })
})
