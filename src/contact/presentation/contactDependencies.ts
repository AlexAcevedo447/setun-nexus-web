import type { SendContactMessage } from '@/contact/application/sendContactMessage'
import { createDependencyContext } from '@/shared/presentation/di/createDependencyContext'

/** Lo que la presentación de contacto necesita. Lo provee el composition root (src/app). */
export type ContactDependencies = {
  readonly sendContactMessage: SendContactMessage
}

export const ContactDependencies = createDependencyContext<ContactDependencies>('Contact')
