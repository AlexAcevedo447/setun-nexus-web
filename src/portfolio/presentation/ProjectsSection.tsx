import type { Project } from '@/portfolio/domain/project'
import { portfolioCopy, type PortfolioCopy } from '@/portfolio/presentation/portfolio.i18n'
import { useProjects } from '@/portfolio/presentation/usePortfolio'
import { useTranslations } from '@/shared/presentation/i18n/locale'
import { SECTION_IDS } from '@/shared/presentation/navigation/sections'
import { SectionHeading } from '@/shared/ui/SectionHeading'
import styles from './portfolio.module.css'

export function ProjectsSection() {
  const t = useTranslations(portfolioCopy)
  const projects = useProjects()

  return (
    <section id={SECTION_IDS.projects} className={styles.section} aria-labelledby="projects-title">
      <div className={styles.inner}>
        <SectionHeading id="projects-title" index="02" label={t.projects.label} title={t.projects.title} />

        {projects.kind === 'failed' && <p role="alert" className={styles.notice}>{t.failed}</p>}
        {projects.kind === 'loading' && <p className="visually-hidden">{t.loading}</p>}
        {projects.kind === 'ready' && (
          <ul className={styles.projectGrid}>
            {projects.value.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} t={t.projects} />
              </li>
            ))}
            {/* Tarjeta fija de la presentación: anuncia el siguiente caso, no es un dato del dominio. */}
            <li className={styles.nextCard}>
              <p className={styles.nextEyebrow}>{t.projects.next.eyebrow}</p>
              <h3 className={styles.nextTitle}>{t.projects.next.title}</h3>
              <p className={styles.cardText}>{t.projects.next.body}</p>
            </li>
          </ul>
        )}
      </div>
    </section>
  )
}

function ProjectCard({ project, t }: { project: Project; t: PortfolioCopy['projects'] }) {
  return (
    <article className={`${styles.card} ${styles.projectCard}`} aria-labelledby={`project-${project.id}`}>
      <div className={styles.badges}>
        <span className={styles.statusBadge}>{t.status[project.status]}</span>
        {project.tags.length > 0 && (
          <span className={styles.tagBadge}>
            <span className="visually-hidden">{t.tagsLabel}: </span>
            {project.tags.join(' · ')}
          </span>
        )}
      </div>
      <h3 id={`project-${project.id}`} className={styles.projectTitle}>
        {project.title}
      </h3>
      <dl className={styles.caseStudy}>
        <div>
          <dt>{t.problem}</dt> <dd>{project.problem}</dd>
        </div>
        <div>
          <dt>{t.solution}</dt> <dd>{project.solution}</dd>
        </div>
        <div>
          <dt>{t.outcome}</dt>{' '}
          {project.outcome.kind === 'achieved' ? (
            <dd>{project.outcome.summary}</dd>
          ) : (
            <dd className={styles.pending}>{t.outcomePending}</dd>
          )}
        </div>
      </dl>
    </article>
  )
}
