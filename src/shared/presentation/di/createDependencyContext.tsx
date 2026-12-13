import { createContext, useContext, type ReactNode } from 'react'

/**
 * Crea un contexto de React tipado para inyectar dependencias en la capa de presentación.
 *
 * Cada módulo declara aquí QUÉ necesita (interfaces de application); el composition root
 * (src/app) decide CON QUÉ implementaciones se cumple. Así la presentación nunca importa
 * infraestructura ni el contenedor global, y la dependencia apunta siempre hacia adentro.
 *
 * @example
 *   export const ContactDeps = createDependencyContext<{ sendContactMessage: SendContactMessage }>('Contact')
 *   // en app:        <ContactDeps.Provider value={container.contact}>…
 *   // en un componente: const { sendContactMessage } = ContactDeps.use()
 */
export function createDependencyContext<T>(moduleName: string) {
  const Context = createContext<T | null>(null)
  Context.displayName = `${moduleName}Dependencies`

  function Provider({ value, children }: { value: T; children: ReactNode }) {
    return <Context.Provider value={value}>{children}</Context.Provider>
  }

  function use(): T {
    const value = useContext(Context)
    if (value === null) {
      throw new Error(
        `Faltan las dependencias del módulo "${moduleName}". ` +
          `Envuelve el árbol con <${moduleName}Dependencies.Provider> en src/app (composition root).`,
      )
    }
    return value
  }

  return { Provider, use } as const
}
