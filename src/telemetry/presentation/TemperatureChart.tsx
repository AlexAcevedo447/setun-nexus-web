import { useState, type PointerEvent } from 'react'
import type { Locale } from '@/shared/domain/locale'
import { exceedsLimit, type TemperatureReading } from '@/telemetry/domain/coldRoom'
import { formatCelsius, formatTime, type TelemetryCopy } from '@/telemetry/presentation/telemetry.i18n'
import styles from './ColdRoomPanel.module.css'

type Props = {
  history: readonly TemperatureReading[]
  limitCelsius: number
  locale: Locale
  t: TelemetryCopy
}

/** Escala vertical fija: la línea de límite siempre queda a la vista y la serie no "salta". */
const Y_PADDING_CELSIUS = 2
const VIEW = { width: 300, height: 80 } as const

/**
 * Gráfica de las últimas lecturas: línea de temperatura (2 px), límite punteado y
 * marcadores en las lecturas que lo superan. Al pasar el puntero muestra la lectura
 * más cercana. Para lectores de pantalla: resumen en aria-label y tabla oculta.
 */
export function TemperatureChart({ history, limitCelsius, locale, t }: Props) {
  const [hover, setHover] = useState<number | null>(null)
  const first = history[0]
  const last = history.at(-1)
  if (!first || !last) return <div className={styles.chartPlaceholder} aria-hidden="true" />

  const values = history.map((r) => r.celsius)
  const yMax = Math.max(limitCelsius + 1, ...values) // deja aire sobre el límite
  const yMin = Math.min(limitCelsius - 6, ...values) - Y_PADDING_CELSIUS / 2
  const t0 = first.at.getTime()
  const span = Math.max(last.at.getTime() - t0, 1)

  // Coordenadas en % del área de la gráfica: sirven al SVG (viewBox) y a los marcadores HTML.
  const xPct = (r: TemperatureReading) => ((r.at.getTime() - t0) / span) * 100
  const yPct = (celsius: number) => ((yMax - celsius) / (yMax - yMin)) * 100
  const toView = (r: TemperatureReading) =>
    `${((xPct(r) / 100) * VIEW.width).toFixed(1)},${((yPct(r.celsius) / 100) * VIEW.height).toFixed(1)}`

  const limitY = (yPct(limitCelsius) / 100) * VIEW.height
  const fmt = (v: number) => `${formatCelsius(v, locale)} °C`
  const hovered = hover === null ? undefined : history[hover]

  function handlePointer(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const pct = ((event.clientX - box.left) / box.width) * 100
    let nearest = 0
    history.forEach((r, i) => {
      if (Math.abs(xPct(r) - pct) < Math.abs(xPct(history[nearest]!) - pct)) nearest = i
    })
    setHover(nearest)
  }

  return (
    <figure className={styles.chart}>
      <div
        className={styles.plot}
        role="img"
        aria-label={t.chartLabel({
          count: history.length,
          min: fmt(Math.min(...values)),
          max: fmt(Math.max(...values)),
          limit: fmt(limitCelsius),
        })}
        onPointerMove={handlePointer}
        onPointerLeave={() => setHover(null)}
      >
        <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} preserveAspectRatio="none" aria-hidden="true">
          <line
            className={styles.limitLine}
            x1="0"
            x2={VIEW.width}
            y1={limitY}
            y2={limitY}
            vectorEffect="non-scaling-stroke"
          />
          <polyline
            className={styles.series}
            points={history.map(toView).join(' ')}
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Marcadores en HTML para que sigan redondos aunque el SVG se estire. */}
        {history.map((r) =>
          exceedsLimit(r, limitCelsius) ? (
            <span
              key={r.at.getTime()}
              className={styles.alertDot}
              style={{ left: `${xPct(r)}%`, top: `${yPct(r.celsius)}%` }}
              aria-hidden="true"
            />
          ) : null,
        )}

        {hovered && (
          <>
            <span className={styles.crosshair} style={{ left: `${xPct(hovered)}%` }} aria-hidden="true" />
            <span
              className={styles.hoverDot}
              style={{ left: `${xPct(hovered)}%`, top: `${yPct(hovered.celsius)}%` }}
              aria-hidden="true"
            />
            <span
              className={styles.tooltip}
              style={{ left: `clamp(3.5rem, ${xPct(hovered)}%, calc(100% - 3.5rem))` }}
              aria-hidden="true"
            >
              {fmt(hovered.celsius)} · {formatTime(hovered.at, locale)}
            </span>
          </>
        )}
      </div>

      <figcaption className={styles.axis} aria-hidden="true">
        <span>{t.ago(Math.round(span / 1000))}</span>
        <span className={styles.axisLimit}>{t.limit(fmt(limitCelsius))}</span>
        <span>{t.now}</span>
      </figcaption>

      <table className="visually-hidden">
        <caption>{t.tableCaption}</caption>
        <thead>
          <tr>
            <th scope="col">{t.time}</th>
            <th scope="col">{t.temperature}</th>
          </tr>
        </thead>
        <tbody>
          {history.map((r) => (
            <tr key={r.at.getTime()}>
              <td>{formatTime(r.at, locale)}</td>
              <td>{fmt(r.celsius)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
