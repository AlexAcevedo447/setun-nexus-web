/**
 * Anclas de las secciones de la página de inicio. Las comparten la navegación (src/app),
 * los botones del hero y las propias secciones de cada módulo, así que viven en shared.
 *
 * Son iguales en ES y EN a propósito: un enlace compartido (…/en#contacto) sigue
 * funcionando al cambiar de idioma, porque el selector conserva el hash.
 */
export const SECTION_IDS = {
  services: 'servicios',
  projects: 'proyectos',
  about: 'sobre-mi',
  contact: 'contacto',
} as const

export type SectionKey = keyof typeof SECTION_IDS

export const sectionHref = (key: SectionKey) => `#${SECTION_IDS[key]}`
