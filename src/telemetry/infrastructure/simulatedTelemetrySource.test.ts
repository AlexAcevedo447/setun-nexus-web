import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { TemperatureReading } from '@/telemetry/domain/coldRoom'
import { SimulatedTelemetrySource } from '@/telemetry/infrastructure/simulatedTelemetrySource'

const NOW = new Date('2026-12-12T10:00:00.000Z')

describe('SimulatedTelemetrySource', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })
  afterEach(() => vi.useRealTimers())

  function subscribe(random = () => 0.5) {
    const source = new SimulatedTelemetrySource({
      clock: { now: () => new Date() },
      intervalMs: 3000,
      backfill: 5,
      random,
    })
    const readings: TemperatureReading[] = []
    const stop = source.subscribe((r) => readings.push(r))
    return { readings, stop }
  }

  it('reenvía la historia reciente en orden cronológico, terminando ahora', () => {
    const { readings } = subscribe()

    expect(readings).toHaveLength(6)
    expect(readings.at(-1)?.at).toEqual(NOW)
    expect(readings[0]?.at).toEqual(new Date(NOW.getTime() - 5 * 3000))
  })

  it('emite una lectura nueva por intervalo y para al cancelar', () => {
    const { readings, stop } = subscribe()

    vi.advanceTimersByTime(9000)
    expect(readings).toHaveLength(9)

    stop()
    vi.advanceTimersByTime(9000)
    expect(readings).toHaveLength(9)
  })

  it('se mantiene cerca de −18 °C y por debajo del límite aun con el ruido máximo', () => {
    const { readings } = subscribe(() => 0.9999) // ruido máximo hacia arriba, puerta cerrada

    vi.advanceTimersByTime(3000 * 200)

    for (const r of readings) {
      expect(r.celsius).toBeGreaterThanOrEqual(-19.5)
      expect(r.celsius).toBeLessThan(-15)
    }
  })
})
