import type { SectionKey } from '@/shared/presentation/navigation/sections'
import type { Translations } from '@/shared/presentation/i18n/locale'

/** Textos propios del sitio (secciones sin módulo): navegación, hero, stack, sobre mí y pie. */
export type SiteCopy = {
  nav: { label: string; links: Record<SectionKey, string> }
  hero: { eyebrow: string; title: string; body: string; primary: string; secondary: string }
  stack: { label: string; items: readonly string[] }
  about: {
    label: string
    title: string
    paragraphs: readonly string[]
    facts: readonly string[]
    linkedin: string
  }
  footer: { tagline: string; focus: string; linksLabel: string; emailLabel: string }
}

/** Nombres de tecnologías: iguales en ambos idiomas salvo "APIs REST" / "REST APIs". */
const STACK = (rest: string) => ['TypeScript', 'JavaScript', 'Node.js', 'React', 'React Native', rest, 'ERP', 'IoT']

export const siteCopy: Translations<SiteCopy> = {
  es: {
    nav: {
      label: 'Secciones',
      links: { services: 'Servicios', projects: 'Proyectos', about: 'Sobre mí', contact: 'Contacto' },
    },
    hero: {
      eyebrow: 'Más allá del binario',
      title: 'Software que mantiene tu operación logística bajo control.',
      body: 'Software a la medida para empresas que necesitan más que una solución genérica. Especialista en ERP, IoT y logística.',
      primary: 'Hablemos de tu operación',
      secondary: 'Ver proyectos',
    },
    stack: { label: 'Stack', items: STACK('APIs REST') },
    about: {
      label: 'Sobre mí',
      title: 'Software a la medida, con oficio de operación',
      paragraphs: [
        'Diseño y construyo software a la medida: aplicaciones web, móviles y backend pensadas para la forma en que trabaja cada empresa, y no al revés.',
        'Mi especialidad es la logística. Llevo tres años construyendo software dentro de una empresa del sector (producto terminado, materia prima, congelados y logística financiera), y ahí aprendí que el mejor sistema es el que la gente de bodega realmente usa.',
        'Trabajo con TypeScript de punta a punta y disfruto especialmente los proyectos de ERP e IoT, donde el software toca el mundo físico.',
      ],
      facts: ['Software a la medida', '3 años en logística', 'Colombia · remoto', 'ES / EN'],
      linkedin: 'Ver mi trayectoria en LinkedIn',
    },
    footer: {
      tagline: 'Más allá del binario',
      focus: 'Software a la medida · ERP, IoT y logística',
      linksLabel: 'Contacto y redes',
      emailLabel: 'Correo',
    },
  },
  en: {
    nav: {
      label: 'Sections',
      links: { services: 'Services', projects: 'Projects', about: 'About', contact: 'Contact' },
    },
    hero: {
      eyebrow: 'Beyond binary',
      title: 'Software that keeps your logistics operation under control.',
      body: 'Custom software for businesses that need more than an off-the-shelf solution. Specialized in ERP, IoT and logistics.',
      primary: 'Let’s talk about your operation',
      secondary: 'See projects',
    },
    stack: { label: 'Stack', items: STACK('REST APIs') },
    about: {
      label: 'About',
      title: 'Custom software, built with an operator’s know-how',
      paragraphs: [
        'I design and build custom software: web, mobile and backend applications shaped around the way each business works, not the other way around.',
        'Logistics is my specialty. For three years I’ve built software inside a logistics company (finished goods, raw materials, frozen products and financial logistics), and that’s where I learned the best system is the one warehouse staff actually use.',
        'I work with TypeScript end to end, and I especially enjoy ERP and IoT projects, where software meets the physical world.',
      ],
      facts: ['Custom software', '3 years in logistics', 'Colombia · remote', 'ES / EN'],
      linkedin: 'See my background on LinkedIn',
    },
    footer: {
      tagline: 'Beyond binary',
      focus: 'Custom software · ERP, IoT & logistics',
      linksLabel: 'Contact and social',
      emailLabel: 'Email',
    },
  },
}
