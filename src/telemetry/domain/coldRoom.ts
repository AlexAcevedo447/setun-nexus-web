/*
 * Dominio de telemetría: lecturas de un cuarto frío y las reglas para interpretarlas.
 * TypeScript puro, sin React ni E/S.
 */

/** Una medición del sensor del cuarto frío. */
export type TemperatureReading = {
  readonly celsius: number
  readonly doorOpen: boolean
  readonly at: Date
}

/** Temperatura máxima admisible para congelados. Por encima, la lectura es una alerta. */
export const COLD_ROOM_LIMIT_CELSIUS = -15

/** Rango físico que un sensor de cuarto frío puede reportar. Fuera de él, es un fallo del sensor. */
export const SENSOR_RANGE_CELSIUS = { min: -50, max: 50 } as const

/** Lecturas que conserva la ventana de historia (gráfica y conteo de alertas). */
export const DEFAULT_HISTORY_SIZE = 24

export const exceedsLimit = (reading: TemperatureReading, limitCelsius: number): boolean =>
  reading.celsius > limitCelsius

/** Descarta valores imposibles (NaN, ±Infinity, fuera del rango del sensor) y fechas inválidas. */
export const isPlausible = (reading: TemperatureReading): boolean =>
  Number.isFinite(reading.celsius) &&
  reading.celsius >= SENSOR_RANGE_CELSIUS.min &&
  reading.celsius <= SENSOR_RANGE_CELSIUS.max &&
  !Number.isNaN(reading.at.getTime())

/** Estado del cuarto frío en un instante: lo que la interfaz necesita para dibujarse. */
export type ColdRoomSnapshot = {
  /** Última lectura válida, o null si aún no ha llegado ninguna. */
  readonly current: TemperatureReading | null
  /** Lecturas válidas más recientes, de la más antigua a la más nueva. */
  readonly history: readonly TemperatureReading[]
  readonly limitCelsius: number
  /** Lecturas de la ventana que superan el límite. */
  readonly alerts: number
}

export const emptySnapshot = (limitCelsius: number): ColdRoomSnapshot => ({
  current: null,
  history: [],
  limitCelsius,
  alerts: 0,
})

/**
 * Incorpora una lectura al estado. Devuelve el mismo snapshot si la lectura no es válida
 * o llega fuera de orden (MQTT no garantiza orden tras una reconexión).
 */
export function recordReading(
  snapshot: ColdRoomSnapshot,
  reading: TemperatureReading,
  historySize: number,
): ColdRoomSnapshot {
  if (!isPlausible(reading)) return snapshot
  if (snapshot.current && reading.at.getTime() <= snapshot.current.at.getTime()) return snapshot

  const history = [...snapshot.history, reading].slice(-historySize)
  return {
    current: reading,
    history,
    limitCelsius: snapshot.limitCelsius,
    alerts: history.filter((r) => exceedsLimit(r, snapshot.limitCelsius)).length,
  }
}
