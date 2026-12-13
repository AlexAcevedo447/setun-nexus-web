/**
 * Puerto: fuente de la hora actual.
 * Los casos de uso dependen de esta interfaz, no de `new Date()`, para ser deterministas en tests.
 */
export interface Clock {
  now(): Date
}
