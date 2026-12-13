import { createDependencyContext } from '@/shared/presentation/di/createDependencyContext'
import type { WatchColdRoom } from '@/telemetry/application/watchColdRoom'

/** Lo que la presentación de telemetría necesita. Lo provee el composition root (src/app). */
export type TelemetryDependencies = {
  readonly watchColdRoom: WatchColdRoom
}

export const TelemetryDependencies = createDependencyContext<TelemetryDependencies>('Telemetry')
