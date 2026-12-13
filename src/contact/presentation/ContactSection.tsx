import type { FormEvent } from 'react'
import { CONTACT_LIMITS, type ContactField } from '@/contact/domain/contactMessage'
import { contactCopy } from '@/contact/presentation/contact.i18n'
import { useContactForm } from '@/contact/presentation/useContactForm'
import { useTranslations } from '@/shared/presentation/i18n/locale'
import { SECTION_IDS } from '@/shared/presentation/navigation/sections'
import { Button } from '@/shared/ui/Button'
import { Field } from '@/shared/ui/Field'
import styles from './ContactSection.module.css'

const fieldId = (field: ContactField) => `contact-${field}`

export function ContactSection() {
  const t = useTranslations(contactCopy)
  const { values, fieldErrors, status, change, submit } = useContactForm({
    // Lleva el foco al primer campo con error para que teclado y lector de pantalla lo encuentren.
    onInvalid: (field) => document.getElementById(fieldId(field))?.focus(),
  })

  const errorFor = (field: ContactField) => {
    const code = fieldErrors[field]
    return code ? t.fieldErrors[field][code] : undefined
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit()
  }

  const submitting = status.kind === 'submitting'

  return (
    <section id={SECTION_IDS.contact} className={styles.section} aria-labelledby="contact-title">
      <div className={styles.inner}>
        <header className={styles.header}>
          <span className={styles.accentBar} aria-hidden="true" />
          <p className={styles.eyebrow}>{t.eyebrow}</p>
          <h2 id="contact-title" className={styles.title}>
            {t.title}
          </h2>
          <p className={styles.intro}>{t.intro}</p>
        </header>

        {/* noValidate: las reglas viven en el dominio; así los mensajes son los mismos en ES/EN. */}
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <Field
            id={fieldId('name')}
            name="name"
            label={t.labels.name}
            autoComplete="name"
            maxLength={CONTACT_LIMITS.name.max}
            value={values.name}
            onChange={(e) => change('name', e.target.value)}
            error={errorFor('name')}
          />
          <Field
            id={fieldId('email')}
            name="email"
            type="email"
            inputMode="email"
            label={t.labels.email}
            autoComplete="email"
            maxLength={CONTACT_LIMITS.email.max}
            value={values.email}
            onChange={(e) => change('email', e.target.value)}
            error={errorFor('email')}
          />
          <Field
            multiline
            id={fieldId('message')}
            name="message"
            label={t.labels.message}
            hint={t.hints.message}
            maxLength={CONTACT_LIMITS.message.max}
            rows={6}
            value={values.message}
            onChange={(e) => change('message', e.target.value)}
            error={errorFor('message')}
          />

          {/* Honeypot: invisible y fuera del orden de tabulación; solo los bots lo llenan. */}
          <div className={styles.honeypot} aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={values.honeypot}
              onChange={(e) => change('honeypot', e.target.value)}
            />
          </div>

          <div className={styles.actions}>
            <Button type="submit" busy={submitting}>
              {submitting ? t.submitting : t.submit}
            </Button>
          </div>

          {/* Las regiones vivas existen siempre para que el lector de pantalla anuncie los cambios. */}
          <div role="status" aria-live="polite">
            {status.kind === 'success' && <p className={styles.success}>{t.success}</p>}
          </div>
          <div role="alert">
            {status.kind === 'failed' && (
              <p className={styles.failure}>{t.deliveryErrors[status.reason]}</p>
            )}
          </div>
        </form>
      </div>
    </section>
  )
}
