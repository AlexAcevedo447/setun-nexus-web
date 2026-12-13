import type { TemperatureReading } from '@/telemetry/domain/coldRoom'

export type ReadingListener = (reading: TemperatureReading) => void
export type Unsubscribe = () => void

/**
 * Puerto de entrada de datos: flujo de lecturas de un cuarto frío.
 *
 * Contrato:
 *  - `subscribe` empieza a entregar lecturas al listener y devuelve la función para parar.
 *  - Puede reenviar primero lecturas recientes (como un mensaje retenido de MQTT), siempre
 *    en orden cronológico.
 *  - Tras llamar a Unsubscribe no se entrega ninguna lectura más.
 */
export interface TelemetrySource {
  subscribe(listener: ReadingListener): Unsubscribe
}
