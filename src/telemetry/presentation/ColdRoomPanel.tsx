import { useLocale, useTranslations } from '@/shared/presentation/i18n/locale'
import { formatCelsius, telemetryCopy } from '@/telemetry/presentation/telemetry.i18n'
import { TemperatureChart } from '@/telemetry/presentation/TemperatureChart'
import { useColdRoom } from '@/telemetry/presentation/useColdRoom'
import styles from './ColdRoomPanel.module.css'

/**
 * Panel de un cuarto frío en vivo: temperatura actual, gráfica de las últimas lecturas
 * con el límite, estado de conexión y filas Puerta / Sensor / Alertas.
 * La etiqueta DEMO es visible y el panel se anuncia como demostración con datos simulados.
 */
export function ColdRoomPanel() {
  const locale = useLocale()
  const t = useTranslations(telemetryCopy)
  const { current, history, limitCelsius, alerts } = useColdRoom()
  const online = current !== null

  return (
    <section className={styles.panel} aria-label={`${t.room} · ${t.demoDescription}`}>
      <header className={styles.top}>
        <p className={styles.room}>
          {t.room} · <span className={styles.demo}>{t.demo}</span>
        </p>
        <p className={styles.status}>
          <span className={online ? styles.statusDotOn : styles.statusDotOff} aria-hidden="true" />
          {online ? t.online : t.connecting}
        </p>
      </header>

      <p className={styles.reading}>
        {current ? (
          <>
            <span className={styles.value}>{formatCelsius(current.celsius, locale)}</span>
            <span className={styles.unit}>°C</span>
          </>
        ) : (
          <span className={styles.value} aria-hidden="true">
            —
          </span>
        )}
      </p>

      <TemperatureChart history={history} limitCelsius={limitCelsius} locale={locale} t={t} />

      <dl className={styles.rows}>
        <div className={styles.row}>
          <dt>{t.door}</dt>
          <dd>
            {current?.doorOpen && <span className={styles.warnDot} aria-hidden="true" />}
            {current ? (current.doorOpen ? t.doorOpen : t.doorClosed) : '—'}
          </dd>
        </div>
        <div className={styles.row}>
          <dt>{t.sensor}</dt>
          <dd>ESP32 · MQTT</dd>
        </div>
        <div className={styles.row}>
          <dt>{t.alerts}</dt>
          <dd>
            {alerts > 0 && (
              <>
                <span className={styles.warnDot} aria-hidden="true" />
                {t.outOfRange(alerts)} ·{' '}
              </>
            )}
            {t.alertChannels}
          </dd>
        </div>
      </dl>
    </section>
  )
}
