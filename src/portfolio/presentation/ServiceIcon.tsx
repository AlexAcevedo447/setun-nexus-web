import type { JSX } from 'react'
import type { ServiceCategory } from '@/portfolio/domain/service'

/*
 * Íconos de servicios del kit (05-Elementos-de-marca/iconos-servicios), con su geometría
 * original. El kit los dibuja en marino para fondo blanco; aquí los trazos usan
 * currentColor para que se vean sobre las tarjetas marino, y el nodo conserva el escarlata.
 */

const ACCENT = 'var(--color-accent)'

const strokeProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 14,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** icono-iot.svg: chip con antena de señal. */
function IotGlyph() {
  return (
    <>
      <g {...strokeProps}>
        <rect x="35" y="85" width="80" height="80" rx="14" />
        <path d="M60,85 V68" />
        <path d="M90,85 V68" />
        <path d="M60,165 V182" />
        <path d="M90,165 V182" />
        <path d="M130,70 A40,40 0 0 0 110,40" />
        <path d="M160,70 A70,70 0 0 0 110,10" />
      </g>
      <circle cx="75" cy="125" r="15" fill={ACCENT} />
    </>
  )
}

/** icono-erp.svg: módulos unidos por un bus. */
function ErpGlyph() {
  return (
    <>
      <g {...strokeProps}>
        <rect x="30" y="34" width="110" height="24" rx="8" />
        <rect x="30" y="88" width="110" height="24" rx="8" />
        <rect x="30" y="142" width="110" height="24" rx="8" />
        <path d="M140,46 H168 V154 H140" />
        <path d="M140,100 H168" />
      </g>
      <circle cx="168" cy="100" r="13" fill={ACCENT} />
    </>
  )
}

/** icono-logistica.svg: ruta de origen a destino. */
function LogisticsGlyph() {
  return (
    <>
      <g {...strokeProps}>
        <path d="M38,160 H80 A30,30 0 0 0 110,130 V70 A30,30 0 0 1 140,40 H162" />
      </g>
      <circle cx="38" cy="160" r="16" fill="currentColor" />
      <circle cx="162" cy="40" r="16" fill={ACCENT} />
    </>
  )
}

/** icono-arquitectura.svg: capas conectadas, con el nodo central en escarlata. */
function ArchitectureGlyph() {
  return (
    <>
      <g {...strokeProps}>
        <path d="M30,50 H170" />
        <path d="M30,100 H170" />
        <path d="M30,150 H170" />
        <path d="M70,50 V100" />
        <path d="M130,100 V150" />
      </g>
      <circle cx="70" cy="50" r="12" fill="currentColor" />
      <circle cx="130" cy="150" r="12" fill="currentColor" />
      <circle cx="100" cy="100" r="15" fill={ACCENT} />
    </>
  )
}

/** Exhaustivo: si el dominio añade una categoría, TypeScript exige su ícono. */
const GLYPH: Record<ServiceCategory, () => JSX.Element> = {
  custom: ArchitectureGlyph,
  iot: IotGlyph,
  erp: ErpGlyph,
  operations: LogisticsGlyph,
}

/** Decorativo: el título del servicio ya dice qué es. */
export function ServiceIcon({ category, size = 40 }: { category: ServiceCategory; size?: number }) {
  const Glyph = GLYPH[category]
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden="true" focusable="false">
      <Glyph />
    </svg>
  )
}
