import { describe, expect, it } from 'vitest'
import { scrubBreadcrumb, scrubEvent, stripUrl } from '@/app/observability/scrub'

describe('stripUrl', () => {
  it.each([
    ['https://setun-nexus.pages.dev/en?email=a@b.co#contacto', 'https://setun-nexus.pages.dev/en'],
    ['https://setun-nexus.pages.dev/#contacto', 'https://setun-nexus.pages.dev/'],
    ['https://setun-nexus.pages.dev/en', 'https://setun-nexus.pages.dev/en'],
  ])('%s → %s', (input, expected) => {
    expect(stripUrl(input)).toBe(expected)
  })
})

describe('scrubEvent', () => {
  it('quita usuario, cookies, query, cuerpo y cabeceras salvo User-Agent', () => {
    const event = scrubEvent({
      user: { ip_address: '203.0.113.7', email: 'a@b.co' },
      request: {
        url: 'https://setun-nexus.pages.dev/?nombre=Ana',
        headers: { 'User-Agent': 'Firefox', Referer: 'https://otro.sitio/', Cookie: 'x=1' },
        cookies: { x: '1' },
        query_string: 'nombre=Ana',
        data: { message: 'hola' },
      },
    })
    expect(event).toEqual({
      request: { url: 'https://setun-nexus.pages.dev/', headers: { 'User-Agent': 'Firefox' } },
    })
  })

  it('no falla con un evento sin petición', () => {
    expect(scrubEvent({ user: { id: '1' } })).toEqual({})
  })
})

describe('scrubBreadcrumb', () => {
  it.each(['console', 'ui.input'])('descarta las migas de categoría "%s"', (category) => {
    expect(scrubBreadcrumb({ category, data: {} })).toBeNull()
  })

  it('conserva clics y navegación, sin query ni fragmento en las URLs', () => {
    expect(
      scrubBreadcrumb({
        category: 'navigation',
        data: { from: '/?a=1', to: '/en#contacto' },
      }),
    ).toEqual({ category: 'navigation', data: { from: '/', to: '/en' } })
    expect(
      scrubBreadcrumb({ category: 'fetch', data: { url: '/api/contact?debug=1', status_code: 200 } }),
    ).toEqual({ category: 'fetch', data: { url: '/api/contact', status_code: 200 } })
  })
})
