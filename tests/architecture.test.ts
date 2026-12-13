/**
 * Test de arquitectura: hace cumplir la regla de dependencias hacia adentro.
 *
 *   domain          → solo domain (propio o de shared). Sin React, sin paquetes, sin E/S.
 *   application     → domain, application.                Sin React, sin paquetes, sin E/S.
 *   infrastructure  → domain, application, infrastructure. Sin React.
 *   presentation    → domain, application, presentation, shared/ui. Nunca infrastructure.
 *   Un módulo solo importa de sí mismo o de shared. Solo src/app (composition root) ve todo.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src')
const MODULES = ['contact', 'portfolio', 'telemetry', 'shared'] as const
const LAYERS = ['domain', 'application', 'infrastructure', 'presentation'] as const
type Layer = (typeof LAYERS)[number] | 'ui'

const ALLOWED: Record<Layer, readonly Layer[]> = {
  domain: ['domain'],
  application: ['domain', 'application'],
  infrastructure: ['domain', 'application', 'infrastructure'],
  presentation: ['domain', 'application', 'presentation', 'ui'],
  ui: ['domain', 'ui'],
}

/** Capas que deben ser TypeScript puro: ni paquetes externos ni APIs del navegador. */
const PURE: readonly Layer[] = ['domain', 'application']
const FORBIDDEN_GLOBALS = /\b(fetch|window|document|localStorage|sessionStorage|XMLHttpRequest|navigator)\b/

type Location = { kind: 'module'; module: string; layer: Layer } | { kind: 'app' }

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
}

function locate(fileOrSpec: string): Location | null {
  const parts = relative(SRC, fileOrSpec).split(sep)
  const [mod, layer] = parts
  if (mod === 'app') return { kind: 'app' }
  if (!mod || !layer) return null
  if (!(MODULES as readonly string[]).includes(mod)) return null
  if (layer === 'ui' && mod === 'shared') return { kind: 'module', module: mod, layer: 'ui' }
  if ((LAYERS as readonly string[]).includes(layer))
    return { kind: 'module', module: mod, layer: layer as Layer }
  return null
}

function importsOf(code: string): string[] {
  const specs: string[] = []
  const re = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]/g
  for (const m of code.matchAll(re)) specs.push((m[1] ?? m[2] ?? m[3])!)
  return specs
}

const stripComments = (code: string) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')

const sourceFiles = walk(SRC).filter(
  (f) => /\.(ts|tsx)$/.test(f) && !/\.test\.tsx?$/.test(f) && !f.endsWith('.d.ts'),
)

describe('Arquitectura', () => {
  it.each(MODULES.flatMap((m) => LAYERS.map((l) => [m, l] as const)))(
    'existe la capa %s/%s',
    (mod, layer) => {
      expect(statSync(join(SRC, mod, layer)).isDirectory()).toBe(true)
    },
  )

  it('respeta la regla de dependencias en todos los archivos de src/', () => {
    const violations: string[] = []

    for (const file of sourceFiles) {
      const from = locate(file)
      if (!from || from.kind === 'app') continue // el composition root puede verlo todo
      const code = stripComments(readFileSync(file, 'utf8'))
      const where = relative(SRC, file)

      for (const spec of importsOf(code)) {
        const isInternal = spec.startsWith('@/') || spec.startsWith('.')
        if (!isInternal) {
          if (PURE.includes(from.layer)) violations.push(`${where}: capa pura importa el paquete "${spec}"`)
          else if (from.layer === 'infrastructure' && spec.startsWith('react'))
            violations.push(`${where}: infraestructura importa "${spec}"`)
          continue
        }
        if (/\.css$/.test(spec)) continue

        const target = locate(spec.startsWith('@/') ? join(SRC, spec.slice(2)) : resolve(dirname(file), spec))
        if (!target) continue
        if (target.kind === 'app') {
          violations.push(`${where}: importa el composition root "${spec}" (dependencia hacia afuera)`)
          continue
        }
        if (target.module !== from.module && target.module !== 'shared') {
          violations.push(`${where}: el módulo "${from.module}" importa el módulo "${target.module}"`)
        }
        if (!ALLOWED[from.layer].includes(target.layer)) {
          violations.push(`${where}: ${from.layer} no puede depender de ${target.layer} ("${spec}")`)
        }
      }

      if (PURE.includes(from.layer)) {
        const hit = code.match(FORBIDDEN_GLOBALS)
        if (hit) violations.push(`${where}: capa pura usa la API del entorno "${hit[0]}"`)
      }
    }

    expect(violations).toEqual([])
  })
})
