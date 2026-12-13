/**
 * Result: representa el éxito o el fallo de una operación sin lanzar excepciones.
 *
 * Los errores esperables (validación, red, reglas de negocio) viajan como valores
 * tipados; las excepciones quedan para errores de programación.
 */
export type Ok<T> = { readonly ok: true; readonly value: T }
export type Err<E> = { readonly ok: false; readonly error: E }
export type Result<T, E> = Ok<T> | Err<E>

export const ok = <T>(value: T): Ok<T> => ({ ok: true, value })
export const err = <E>(error: E): Err<E> => ({ ok: false, error })

/** Result sin valor útil en caso de éxito. */
export const okVoid = (): Ok<void> => ({ ok: true, value: undefined })

export const isOk = <T, E>(r: Result<T, E>): r is Ok<T> => r.ok
export const isErr = <T, E>(r: Result<T, E>): r is Err<E> => !r.ok

/** Transforma el valor si es Ok; propaga el error sin tocarlo. */
export const map = <T, U, E>(r: Result<T, E>, fn: (value: T) => U): Result<U, E> =>
  r.ok ? ok(fn(r.value)) : r

/** Transforma el error si es Err; propaga el valor sin tocarlo. */
export const mapErr = <T, E, F>(r: Result<T, E>, fn: (error: E) => F): Result<T, F> =>
  r.ok ? r : err(fn(r.error))

/** Encadena una operación que también puede fallar. */
export const andThen = <T, U, E, F>(
  r: Result<T, E>,
  fn: (value: T) => Result<U, F>,
): Result<U, E | F> => (r.ok ? fn(r.value) : r)
