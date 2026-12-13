/*
 * Dominio de portafolio: servicios que se ofrecen. TypeScript puro, sin React ni E/S.
 *
 * Los textos llegan ya en el idioma pedido: el idioma es un parámetro de la consulta
 * (ver ServiceRepository), no una propiedad de la entidad.
 */

/**
 * Disciplina del servicio. Es un concepto del negocio (qué tipo de trabajo es), no un
 * ícono: la presentación decide cómo se dibuja cada categoría.
 *
 * El orden de esta lista ES el orden en que se ofrecen: primero el servicio principal
 * (software a la medida, el paraguas) y después las especialidades.
 */
export const SERVICE_CATEGORIES = ['custom', 'erp', 'iot', 'operations'] as const
export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number]

/** El servicio paraguas; los demás son especialidades dentro de él. */
export const PRIMARY_SERVICE_CATEGORY: ServiceCategory = 'custom'

export type Service = {
  readonly id: string
  readonly category: ServiceCategory
  readonly title: string
  readonly description: string
}

export const isPrimaryService = (service: Service): boolean =>
  service.category === PRIMARY_SERVICE_CATEGORY

/** Comparador para ordenar servicios según SERVICE_CATEGORIES. */
export const byServiceCategory = (a: Service, b: Service): number =>
  SERVICE_CATEGORIES.indexOf(a.category) - SERVICE_CATEGORIES.indexOf(b.category)
