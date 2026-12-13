import type { TelemetrySource, Unsubscribe } from '@/telemetry/application/ports/telemetrySource'
import {
  COLD_ROOM_LIMIT_CELSIUS,
  DEFAULT_HISTORY_SIZE,
  emptySnapshot,
  recordReading,
  type ColdRoomSnapshot,
} from '@/telemetry/domain/coldRoom'

export type SnapshotListener = (snapshot: ColdRoomSnapshot) => void

/**
 * Caso de uso: vigilar un cuarto frío.
 * Se suscribe a la fuente de telemetría, aplica las reglas del dominio a cada lectura
 * (descartar lecturas imposibles o desordenadas, ventana de historia, conteo de alertas)
 * y entrega un snapshot nuevo cada vez que el estado cambia.
 */
export class WatchColdRoom {
  private readonly source: TelemetrySource
  private readonly historySize: number
  private readonly limitCelsius: number

  constructor(deps: { source: TelemetrySource; historySize?: number; limitCelsius?: number }) {
    this.source = deps.source
    this.historySize = deps.historySize ?? DEFAULT_HISTORY_SIZE
    this.limitCelsius = deps.limitCelsius ?? COLD_ROOM_LIMIT_CELSIUS
  }

  /** Estado antes de recibir lecturas, para el primer render. */
  initialSnapshot(): ColdRoomSnapshot {
    return emptySnapshot(this.limitCelsius)
  }

  /** Cada suscripción tiene su propio estado; devuelve la función para dejar de vigilar. */
  execute(onSnapshot: SnapshotListener): Unsubscribe {
    let snapshot = this.initialSnapshot()
    let active = true

    const unsubscribe = this.source.subscribe((reading) => {
      if (!active) return // protege contra fuentes que entregan después de cancelar
      const next = recordReading(snapshot, reading, this.historySize)
      if (next === snapshot) return
      snapshot = next
      onSnapshot(snapshot)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }
}
