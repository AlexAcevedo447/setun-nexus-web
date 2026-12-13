/*
 * Dominio de portafolio: proyectos mostrados como caso de estudio (Problema / Solución / Resultado).
 */

/** Estado de publicación. Códigos estables; las etiquetas ("en desarrollo", "publicado") son de la presentación. */
export const PROJECT_STATUSES = ['in-development', 'published'] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

/** El resultado medible de un proyecto, o la constancia de que aún no existe. */
export type ProjectOutcome =
  | { readonly kind: 'pending' }
  | { readonly kind: 'achieved'; readonly summary: string }

type ProjectBase = {
  readonly id: string
  readonly title: string
  readonly problem: string
  readonly solution: string
  /** Áreas y tecnologías principales, en el orden en que se muestran. */
  readonly tags: readonly string[]
}

/**
 * Regla del dominio, garantizada por el tipo: un proyecto publicado SIEMPRE tiene un
 * resultado logrado. Solo un proyecto en desarrollo puede tener el resultado pendiente.
 * Así es imposible mostrar como terminado algo sin resultado que lo respalde.
 */
export type Project =
  | (ProjectBase & { readonly status: 'in-development'; readonly outcome: ProjectOutcome })
  | (ProjectBase & {
      readonly status: 'published'
      readonly outcome: Extract<ProjectOutcome, { kind: 'achieved' }>
    })
