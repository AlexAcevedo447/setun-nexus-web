import type {
  PortfolioReadError,
  ProjectRepository,
  ServiceRepository,
} from '@/portfolio/application/ports/portfolioRepositories'
import type { Project } from '@/portfolio/domain/project'
import type { Service } from '@/portfolio/domain/service'
import type { Locale } from '@/shared/domain/locale'
import { ok, type Result } from '@/shared/domain/result'

/*
 * Adaptador: contenido del portafolio escrito en el propio código, en ES y EN.
 * Record<Locale, …> obliga a TypeScript a exigir ambos idiomas.
 * Sustituible por un CMS o una API implementando los mismos puertos.
 */

const SERVICES: Record<Locale, readonly Service[]> = {
  es: [
    {
      id: 'custom-software',
      category: 'custom',
      title: 'Software a la medida',
      description:
        'Aplicaciones web, móviles y backend diseñadas para tu operación, con arquitectura limpia que crece contigo.',
    },
    {
      id: 'erp',
      category: 'erp',
      title: 'ERP',
      description:
        'Sistemas de gestión que integran inventario, finanzas y operación en una sola fuente de verdad.',
    },
    {
      id: 'iot-monitoring',
      category: 'iot',
      title: 'IoT y monitoreo',
      description:
        'Sensores y telemetría en tiempo real (cadena de frío, activos) con alertas cuando algo se sale de control.',
    },
    {
      id: 'logistics-operations',
      category: 'operations',
      title: 'Logística y operaciones',
      description: 'Trazabilidad, rutas e integración entre bodega, transporte y finanzas.',
    },
  ],
  en: [
    {
      id: 'custom-software',
      category: 'custom',
      title: 'Custom software',
      description:
        'Web, mobile and backend applications built around your operation, with clean architecture that grows with you.',
    },
    {
      id: 'erp',
      category: 'erp',
      title: 'ERP',
      description:
        'Management systems that unify inventory, finance and operations into a single source of truth.',
    },
    {
      id: 'iot-monitoring',
      category: 'iot',
      title: 'IoT & monitoring',
      description:
        'Real-time sensors and telemetry (cold chain, assets) with alerts when something goes off track.',
    },
    {
      id: 'logistics-operations',
      category: 'operations',
      title: 'Logistics & operations',
      description: 'Traceability, routing and integration across warehouse, transport and finance.',
    },
  ],
}

const PROJECTS: Record<Locale, readonly Project[]> = {
  es: [
    {
      id: 'cold-chain-monitor',
      status: 'in-development',
      title: 'Monitor de cadena de frío',
      problem:
        'Un cuarto frío que pierde temperatura de noche puede arruinar inventario antes de que alguien lo note.',
      solution:
        'Sensor de bajo costo que reporta cada minuto, backend que detecta desviaciones y avisa al responsable.',
      outcome: { kind: 'pending' },
      tags: ['IoT', 'TypeScript'],
    },
  ],
  en: [
    {
      id: 'cold-chain-monitor',
      status: 'in-development',
      title: 'Cold-chain monitor',
      problem: 'A cold room that loses temperature overnight can ruin inventory before anyone notices.',
      solution:
        'A low-cost sensor reporting every minute, and a backend that detects deviations and alerts whoever is on duty.',
      outcome: { kind: 'pending' },
      tags: ['IoT', 'TypeScript'],
    },
  ],
}

/**
 * Un solo adaptador para ambos puertos porque comparten fuente. Expone cada puerto por
 * separado: el composition root entrega `services` a GetServices y `projects` a
 * GetProjects, y cada caso de uso solo ve el suyo.
 */
export class StaticPortfolioRepository {
  readonly services: ServiceRepository = {
    findAll: async (locale): Promise<Result<readonly Service[], PortfolioReadError>> =>
      ok(SERVICES[locale]),
  }

  readonly projects: ProjectRepository = {
    findAll: async (locale): Promise<Result<readonly Project[], PortfolioReadError>> =>
      ok(PROJECTS[locale]),
  }
}
