import { useEffect, useState } from 'react'
import type { ColdRoomSnapshot } from '@/telemetry/domain/coldRoom'
import { TelemetryDependencies } from '@/telemetry/presentation/telemetryDependencies'

/** Estado vivo del cuarto frío. Se suscribe al montar y se da de baja al desmontar. */
export function useColdRoom(): ColdRoomSnapshot {
  const { watchColdRoom } = TelemetryDependencies.use()
  const [snapshot, setSnapshot] = useState(() => watchColdRoom.initialSnapshot())

  // StrictMode monta dos veces en desarrollo: la baja del primer montaje detiene su intervalo.
  useEffect(() => watchColdRoom.execute(setSnapshot), [watchColdRoom])

  return snapshot
}
