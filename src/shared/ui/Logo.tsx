import type { Locale } from '@/shared/domain/locale'

/**
 * Logo de SETUN Nexus. Usa los SVG originales del kit (public/brand/logo) y aplica las reglas
 * de la guía de marca:
 *  - Tamaño mínimo: horizontal 120 px de ancho visible; símbolo 16 px de alto visible.
 *  - Espacio libre mínimo = diámetro de un nodo del extremo.
 *  - Nunca deformar, rotar, recolorear, añadir sombras ni filtros: por eso este componente
 *    no acepta className ni style.
 *  - Contraste: "on-light" (logo marino) para fondos claros, "on-dark" (logo blanco) para marino.
 */
export type LogoVariant = 'horizontal' | 'horizontal-tagline' | 'vertical' | 'symbol'
export type LogoTone = 'on-light' | 'on-dark'

type LogoProps = {
  variant?: LogoVariant
  tone: LogoTone
  /** Altura renderizada en px. Se sube al mínimo de la guía si es menor. */
  height: number
  /** Obligatorio con "horizontal-tagline": elige el lema en español o inglés. */
  locale?: Locale
}

/** Proporciones (ancho/alto) de los viewBox del kit. */
const ASPECT: Record<LogoVariant, number> = {
  horizontal: 1014 / 420,
  'horizontal-tagline': 1014 / 420,
  vertical: 583 / 669,
  symbol: 536 / 644,
}

/** Alturas mínimas en px de SVG, derivadas de los tamaños mínimos de la guía (ver tokens.css). */
const MIN_HEIGHT: Record<LogoVariant, number> = {
  horizontal: Math.ceil(136 / ASPECT.horizontal),
  'horizontal-tagline': Math.ceil(136 / ASPECT['horizontal-tagline']),
  vertical: 20,
  symbol: 20,
}

/** Margen extra para completar el espacio libre (los SVG ya incluyen ~87 %). */
const CLEARSPACE_EXTRA = 0.021

const TAGLINE: Record<Locale, string> = {
  es: 'Más allá del binario',
  en: 'Beyond binary',
}

function fileName(variant: LogoVariant, tone: LogoTone, locale: Locale): string {
  // En el kit, el sufijo indica el FONDO: "claro" = logo marino; "oscuro" = logo blanco.
  const background = tone === 'on-light' ? 'claro' : 'oscuro'
  switch (variant) {
    case 'horizontal':
      return `horizontal-${background}`
    case 'horizontal-tagline':
      return `horizontal-lema-${locale}-${background}`
    case 'vertical':
      return `vertical-${background}`
    case 'symbol':
      return `simbolo-${background}`
  }
}

export function Logo({ variant = 'horizontal', tone, height, locale = 'es' }: LogoProps) {
  const min = MIN_HEIGHT[variant]
  if (import.meta.env.DEV && height < min) {
    console.warn(
      `[Logo] ${variant} a ${height}px está por debajo del mínimo de la guía; se usa ${min}px.`,
    )
  }
  const renderHeight = Math.max(height, min)
  const renderWidth = Math.round(renderHeight * ASPECT[variant])
  const clearspace = Math.ceil(renderHeight * CLEARSPACE_EXTRA)

  const alt =
    variant === 'horizontal-tagline' ? `SETUN Nexus · ${TAGLINE[locale]}` : 'SETUN Nexus'

  return (
    <img
      src={`${import.meta.env.BASE_URL}brand/logo/${fileName(variant, tone, locale)}.svg`}
      alt={alt}
      width={renderWidth}
      height={renderHeight}
      decoding="async"
      style={{
        padding: clearspace,
        boxSizing: 'content-box',
        flexShrink: 0,
        // height:auto mantiene la proporción si el contenedor encoge el ancho (nunca deformar);
        // min-width impide bajar del tamaño mínimo de la guía.
        height: 'auto',
        minWidth: Math.round(min * ASPECT[variant]),
      }}
    />
  )
}
