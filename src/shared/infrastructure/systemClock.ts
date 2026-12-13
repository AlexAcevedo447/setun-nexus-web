import type { Clock } from '@/shared/application/clock'

/** Adaptador: hora del sistema. */
export class SystemClock implements Clock {
  now(): Date {
    return new Date()
  }
}
