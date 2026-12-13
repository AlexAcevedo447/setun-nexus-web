import type { Locale } from '@/shared/domain/locale'
import type { Translations } from '@/shared/presentation/i18n/locale'

export type TelemetryCopy = {
  room: string
  demo: string
  demoDescription: string
  online: string
  connecting: string
  now: string
  limit: (value: string) => string
  ago: (seconds: number) => string
  door: string
  doorOpen: string
  doorClosed: string
  sensor: string
  alerts: string
  alertChannels: string
  outOfRange: (count: number) => string
  chartLabel: (args: { count: number; min: string; max: string; limit: string }) => string
  tableCaption: string
  time: string
  temperature: string
}

export const telemetryCopy: Translations<TelemetryCopy> = {
  es: {
    room: 'Cuarto frío 02',
    demo: 'Demo',
    demoDescription: 'Demostración con datos simulados',
    online: 'En línea',
    connecting: 'Conectando…',
    now: 'ahora',
    limit: (v) => `límite ${v}`,
    ago: (s) => (s < 120 ? `−${s} s` : `−${Math.round(s / 60)} min`),
    door: 'Puerta',
    doorOpen: 'Abierta',
    doorClosed: 'Cerrada',
    sensor: 'Sensor',
    alerts: 'Alertas',
    alertChannels: 'WhatsApp · Email',
    outOfRange: (n) => (n === 1 ? '1 fuera de límite' : `${n} fuera de límite`),
    chartLabel: ({ count, min, max, limit }) =>
      `Últimas ${count} lecturas: entre ${min} y ${max}. Límite ${limit}.`,
    tableCaption: 'Últimas lecturas del cuarto frío',
    time: 'Hora',
    temperature: 'Temperatura',
  },
  en: {
    room: 'Cold room 02',
    demo: 'Demo',
    demoDescription: 'Demo with simulated data',
    online: 'Online',
    connecting: 'Connecting…',
    now: 'now',
    limit: (v) => `limit ${v}`,
    ago: (s) => (s < 120 ? `−${s} s` : `−${Math.round(s / 60)} min`),
    door: 'Door',
    doorOpen: 'Open',
    doorClosed: 'Closed',
    sensor: 'Sensor',
    alerts: 'Alerts',
    alertChannels: 'WhatsApp · Email',
    outOfRange: (n) => `${n} out of range`,
    chartLabel: ({ count, min, max, limit }) =>
      `Last ${count} readings: between ${min} and ${max}. Limit ${limit}.`,
    tableCaption: 'Latest cold room readings',
    time: 'Time',
    temperature: 'Temperature',
  },
}

const NUMBER_LOCALE: Record<Locale, string> = { es: 'es-CO', en: 'en-US' }

/** "−18,4" (es) / "−18.4" (en), con el signo menos tipográfico del prototipo. */
export function formatCelsius(value: number, locale: Locale, decimals = 1): string {
  return new Intl.NumberFormat(NUMBER_LOCALE[locale], {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
    .format(value)
    .replace('-', '−')
}

export function formatTime(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(NUMBER_LOCALE[locale], { timeStyle: 'medium' }).format(date)
}
