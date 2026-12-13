import type { ProjectStatus } from '@/portfolio/domain/project'
import type { Translations } from '@/shared/presentation/i18n/locale'

export type PortfolioCopy = {
  services: { label: string; title: string }
  projects: {
    label: string
    title: string
    /** Exhaustivo: TypeScript exige una etiqueta por cada estado del dominio. */
    status: Record<ProjectStatus, string>
    problem: string
    solution: string
    outcome: string
    outcomePending: string
    tagsLabel: string
    next: { eyebrow: string; title: string; body: string }
  }
  loading: string
  failed: string
}

export const portfolioCopy: Translations<PortfolioCopy> = {
  es: {
    services: { label: 'Servicios', title: 'Lo que construyo' },
    projects: {
      label: 'Proyectos',
      title: 'Casos y laboratorio',
      status: { 'in-development': 'En desarrollo', published: 'Publicado' },
      problem: 'Problema.',
      solution: 'Solución.',
      outcome: 'Resultado.',
      outcomePending: 'Pendiente: publicaré la métrica cuando el prototipo esté funcionando en una operación real.',
      tagsLabel: 'Áreas',
      next: {
        eyebrow: 'Próximo',
        title: 'Próximo proyecto',
        body: 'Por ejemplo: una integración ERP ↔ facturación electrónica, o un tablero de despachos en tiempo real.',
      },
    },
    loading: 'Cargando…',
    failed: 'No se pudo cargar esta sección. Recarga la página para intentarlo de nuevo.',
  },
  en: {
    services: { label: 'Services', title: 'What I build' },
    projects: {
      label: 'Projects',
      title: 'Case studies & lab',
      status: { 'in-development': 'In progress', published: 'Published' },
      problem: 'Problem.',
      solution: 'Solution.',
      outcome: 'Result.',
      outcomePending: "Pending: I'll publish the metric once the prototype is running in a real operation.",
      tagsLabel: 'Areas',
      next: {
        eyebrow: 'Next',
        title: 'Next project',
        body: 'For example: an ERP ↔ e-invoicing integration, or a real-time dispatch dashboard.',
      },
    },
    loading: 'Loading…',
    failed: "This section couldn't be loaded. Reload the page to try again.",
  },
}
