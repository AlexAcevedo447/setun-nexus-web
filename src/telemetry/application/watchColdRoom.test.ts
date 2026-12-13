import { describe, expect, it } from 'vitest'
import type {
  ReadingListener,
  TelemetrySource,
} from '@/telemetry/application/ports/telemetrySource'
import { WatchColdRoom } from '@/telemetry/application/watchColdRoom'
import type { ColdRoomSnapshot, TemperatureReading } from '@/telemetry/domain/coldRoom'

// ── Doble de prueba del puerto: la prueba decide cuándo llega cada lectura ──
class ManualTelemetrySource implements TelemetrySource {
  private listener: ReadingListener | null = null
  subscriptions = 0
  unsubscriptions = 0

  subscribe(listener: ReadingListener) {
    this.subscriptions++
    this.listener = listener
    return () => {
      this.unsubscriptions++
    }
  }

  /** Simula una fuente que sigue entregando aunque se haya cancelado (rompe el contrato). */
  emit(reading: TemperatureReading) {
    this.listener?.(reading)
  }
}

const T0 = Date.parse('2026-12-12T10:00:00.000Z')
let seq = 0
const reading = (celsius: number, doorOpen = false): TemperatureReading => ({
  celsius,
  doorOpen,
  at: new Date(T0 + ++seq * 3000),
})

function setup(options: { historySize?: number; limitCelsius?: number } = {}) {
  const source = new ManualTelemetrySource()
  const useCase = new WatchColdRoom({ source, ...options })
  const snapshots: ColdRoomSnapshot[] = []
  const stop = useCase.execute((s) => snapshots.push(s))
  const last = () => snapshots.at(-1)
  return { source, useCase, snapshots, stop, last }
}

describe('WatchColdRoom', () => {
  it('el estado inicial no tiene lecturas ni alertas y usa el límite de −15 °C', () => {
    const { useCase } = setup()

    expect(useCase.initialSnapshot()).toEqual({ current: null, history: [], limitCelsius: -15, alerts: 0 })
  })

  it('entrega un snapshot por cada lectura válida, con la última como actual', () => {
    const { source, snapshots, last } = setup()
    const a = reading(-18.2)
    const b = reading(-17.9, true)

    source.emit(a)
    source.emit(b)

    expect(snapshots).toHaveLength(2)
    expect(last()?.current).toBe(b)
    expect(last()?.history).toEqual([a, b])
  })

  it('conserva solo las últimas N lecturas, de la más antigua a la más nueva', () => {
    const { source, last } = setup({ historySize: 3 })
    const readings = [-18, -18.1, -18.2, -18.3, -18.4].map((c) => reading(c))

    readings.forEach((r) => source.emit(r))

    expect(last()?.history).toEqual(readings.slice(-3))
  })

  it('cuenta como alerta solo lo que supera el límite (el límite exacto no es alerta)', () => {
    const { source, last } = setup()

    ;[-18, -15, -14.9, -12].forEach((c) => source.emit(reading(c)))

    expect(last()?.alerts).toBe(2)
  })

  it('las alertas salen de la cuenta cuando salen de la ventana de historia', () => {
    const { source, last } = setup({ historySize: 2 })

    source.emit(reading(-10))
    expect(last()?.alerts).toBe(1)
    source.emit(reading(-18))
    source.emit(reading(-18))

    expect(last()?.alerts).toBe(0)
  })

  it('respeta un límite configurado', () => {
    const { source, last } = setup({ limitCelsius: -20 })

    source.emit(reading(-18))

    expect(last()).toMatchObject({ limitCelsius: -20, alerts: 1 })
  })

  it.each([
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
    ['por debajo del rango del sensor', -51],
    ['por encima del rango del sensor', 51],
  ])('descarta una lectura imposible (%s) sin emitir snapshot', (_case, celsius) => {
    const { source, snapshots } = setup()

    source.emit(reading(celsius))

    expect(snapshots).toHaveLength(0)
  })

  it('descarta una lectura con fecha inválida', () => {
    const { source, snapshots } = setup()

    source.emit({ celsius: -18, doorOpen: false, at: new Date('no es fecha') })

    expect(snapshots).toHaveLength(0)
  })

  it('descarta lecturas repetidas o fuera de orden', () => {
    const { source, snapshots, last } = setup()
    const first = reading(-18)
    const second = reading(-17)

    source.emit(second)
    source.emit(first) // más antigua que la actual
    source.emit(second) // misma marca de tiempo

    expect(snapshots).toHaveLength(1)
    expect(last()?.current).toBe(second)
  })

  it('al detenerse cancela la suscripción y ignora entregas tardías de la fuente', () => {
    const { source, snapshots, stop } = setup()

    stop()
    source.emit(reading(-18))

    expect(source.unsubscriptions).toBe(1)
    expect(snapshots).toHaveLength(0)
  })

  it('cada ejecución tiene su propio estado', () => {
    const source = new ManualTelemetrySource()
    const useCase = new WatchColdRoom({ source })
    const a: ColdRoomSnapshot[] = []
    useCase.execute((s) => a.push(s))
    source.emit(reading(-18))

    const b: ColdRoomSnapshot[] = []
    useCase.execute((s) => b.push(s))
    source.emit(reading(-17))

    expect(source.subscriptions).toBe(2)
    expect(b[0]?.history).toHaveLength(1)
  })
})
