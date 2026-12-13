import type { Clock } from '@/shared/application/clock'
import type {
  ReadingListener,
  TelemetrySource,
  Unsubscribe,
} from '@/telemetry/application/ports/telemetrySource'
import type { TemperatureReading } from '@/telemetry/domain/coldRoom'

type Options = {
  clock: Clock
  /** Cada cuánto llega una lectura nueva. */
  intervalMs?: number
  /** Lecturas recientes que se reenvían al suscribirse, para que la gráfica no empiece vacía. */
  backfill?: number
  /** Inyectable para tests deterministas. Devuelve un número en [0, 1). */
  random?: () => number
}

/** Temperatura de consigna de un cuarto de congelados. */
const SETPOINT_CELSIUS = -18
/** Qué tanto vuelve la temperatura hacia la consigna en cada paso (compresor regulando). */
const REVERSION = 0.35
/** Ruido máximo por paso, en °C (la mitad hacia cada lado). */
const NOISE_CELSIUS = 0.8
/** Probabilidad de que una lectura reporte la puerta abierta (carga y descarga). */
const DOOR_OPEN_PROBABILITY = 0.04
/** Calor que entra con la puerta abierta, en °C. */
const DOOR_OPEN_WARMING = 0.9

/**
 * Adaptador de demostración: simula un ESP32 que publica por MQTT una lectura cerca de
 * −18 °C cada pocos segundos. Paseo aleatorio con regreso a la consigna, así que la serie
 * se ve real pero nunca se escapa del rango.
 *
 * Se reemplaza por un adaptador MQTT-over-WebSocket o SSE implementando el mismo puerto.
 */
export class SimulatedTelemetrySource implements TelemetrySource {
  private readonly clock: Clock
  private readonly intervalMs: number
  private readonly backfill: number
  private readonly random: () => number

  constructor(options: Options) {
    this.clock = options.clock
    this.intervalMs = options.intervalMs ?? 3000
    this.backfill = options.backfill ?? 23
    this.random = options.random ?? Math.random
  }

  subscribe(listener: ReadingListener): Unsubscribe {
    let celsius = SETPOINT_CELSIUS
    const next = (at: Date): TemperatureReading => {
      const doorOpen = this.random() < DOOR_OPEN_PROBABILITY
      const noise = (this.random() - 0.5) * NOISE_CELSIUS
      celsius += (SETPOINT_CELSIUS - celsius) * REVERSION + noise + (doorOpen ? DOOR_OPEN_WARMING : 0)
      return { celsius: Math.round(celsius * 10) / 10, doorOpen, at }
    }

    // Historia reciente, en orden cronológico, terminando "ahora".
    const now = this.clock.now().getTime()
    for (let i = this.backfill; i >= 1; i--) {
      listener(next(new Date(now - i * this.intervalMs)))
    }
    listener(next(new Date(now)))

    const timer = setInterval(() => listener(next(this.clock.now())), this.intervalMs)
    return () => clearInterval(timer)
  }
}
