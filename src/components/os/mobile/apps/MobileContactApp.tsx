import {
  faCircleCheck,
  faCircleExclamation,
  faCopy,
  faEnvelope,
  faLocationDot,
  faPaperPlane,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { AnimatePresence, motion } from 'motion/react'
import { useOsReducedMotion } from '../../../../hooks/useOsReducedMotion'
import { osTransition } from '../../../../os/motion'
import {
  useId,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from 'react'
import profileDark from '../../../../assets/profile.jpg'
import profileLight from '../../../../assets/profile-light.jpg'
import {
  contactFormLimits,
  contactInvitation,
  contactPlaceholders,
  contactSocialLinks,
  contactSubtitle,
  contactTitle,
} from '../../../../data/contact'
import { site } from '../../../../data/site'
import {
  emptyContactValues,
  trimContactValues,
  validateContactForm,
  type ContactFieldErrors,
  type ContactFormValues,
} from '../../../../os/contact/validateContactForm'
import { useNotifications } from '../../../../os/NotificationContext'
import {
  getContactConfigurationStatus,
  submitContactMessage,
} from '../../../../services/contactSubmission'
import { MobileAppScroll } from './MobileAppChrome'

const contactConfiguration = getContactConfigurationStatus()
const mailtoHref = site.social.email.trim()
const hasMailtoFallback = mailtoHref.length > 0

type FormStatus =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success' }
  | { kind: 'error'; message: string; code?: string }

function Field({
  id,
  label,
  error,
  children,
  hint,
}: {
  id: string
  label: string
  error?: string
  children: ReactNode
  hint?: string
}) {
  const errorId = `${id}-error`
  const hintId = hint ? `${id}-hint` : undefined

  return (
    <div className={`os-mapp-field${error ? ' os-mapp-field--invalid' : ''}`}>
      <label className="os-mapp-label" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint && !error ? (
        <p id={hintId} className="os-mapp-hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="os-mapp-field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/** Mobile contact experience — shared validation and EmailJS submission. */
export default function MobileContactApp() {
  const formId = useId()
  const reducedMotion = useOsReducedMotion()
  const { push: pushNotification } = useNotifications()
  const [values, setValues] = useState<ContactFormValues>(emptyContactValues)
  const [errors, setErrors] = useState<ContactFieldErrors>({})
  const [status, setStatus] = useState<FormStatus>({ kind: 'idle' })
  const [copied, setCopied] = useState(false)
  const [touched, setTouched] = useState(false)

  const ids = {
    name: `${formId}-name`,
    email: `${formId}-email`,
    subject: `${formId}-subject`,
    message: `${formId}-message`,
  }

  const transition = osTransition(reducedMotion, 'normal')

  const updateField =
    (key: keyof ContactFormValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value
      setValues((prev) => ({ ...prev, [key]: value }))
      if (touched || errors[key]) {
        setErrors((prev) => {
          const next = { ...prev }
          const draft = { ...values, [key]: value }
          const fieldError = validateContactForm(draft)[key]
          if (fieldError) next[key] = fieldError
          else delete next[key]
          return next
        })
      }
      if (status.kind === 'error') {
        setStatus({ kind: 'idle' })
      }
    }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const resetForm = () => {
    setValues(emptyContactValues)
    setErrors({})
    setTouched(false)
    setStatus({ kind: 'idle' })
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status.kind === 'submitting') return
    if (!contactConfiguration.configured) return

    setTouched(true)
    const nextErrors = validateContactForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatus({ kind: 'idle' })
      return
    }

    const payload = trimContactValues(values)
    setStatus({ kind: 'submitting' })
    const eventId = crypto.randomUUID()

    try {
      const result = await submitContactMessage(payload)
      if (result.ok) {
        setValues(emptyContactValues)
        setErrors({})
        setTouched(false)
        setStatus({ kind: 'success' })
        pushNotification({
          id: `contact-success-${eventId}`,
          source: 'contact',
          title: 'Message sent',
          message:
            'Your message was delivered successfully. I will get back to you soon.',
          actionLabel: 'Open Contact',
          actionAppId: 'contact',
        })
        return
      }

      setStatus({
        kind: 'error',
        message: result.message,
        code: result.code,
      })
      pushNotification({
        id: `contact-error-${eventId}`,
        source: 'contact',
        title: 'Message not sent',
        message: result.message,
        actionLabel: 'Open Contact',
        actionAppId: 'contact',
      })
    } catch {
      const message =
        'The contact service could not send your message. Please try again or email me directly.'
      setStatus({ kind: 'error', message, code: 'unknown' })
      pushNotification({
        id: `contact-error-${eventId}`,
        source: 'contact',
        title: 'Message not sent',
        message,
        actionLabel: 'Open Contact',
        actionAppId: 'contact',
      })
    }
  }

  const messageLength = values.message.length
  const messageMax = contactFormLimits.message.max
  const submitting = status.kind === 'submitting'
  const succeeded = status.kind === 'success'
  const deliveryConfigured = contactConfiguration.configured
  const showConfigNotice = !deliveryConfigured && status.kind !== 'error'

  return (
    <MobileAppScroll aria-label="Contact" className="os-mapp-contact">
      <header className="os-mapp-hero os-mapp-hero--compact">
        <div className="os-mapp-avatar os-mapp-avatar--sm">
          <img
            src={profileDark}
            alt={`${site.name} — profile`}
            className="profile-photo os-mapp-avatar-img os-mapp-avatar-img--dark"
          />
          <img
            src={profileLight}
            alt=""
            aria-hidden
            className="profile-photo os-mapp-avatar-img os-mapp-avatar-img--light"
          />
        </div>
        <div className="os-mapp-hero-copy">
          <h2 className="os-mapp-name">{site.name}</h2>
          <p className="os-mapp-role">{contactTitle}</p>
        </div>
      </header>

      <p className="os-mapp-intro-desc">{contactSubtitle}</p>
      <p className="os-mapp-body">{contactInvitation}</p>

      <div className="os-mapp-methods">
        <div className="os-mapp-method">
          <span className="os-mapp-method-icon" aria-hidden>
            <FontAwesomeIcon icon={faEnvelope} />
          </span>
          <div className="os-mapp-method-copy">
            <p className="os-mapp-method-label">Email</p>
            <a href={site.social.email} className="os-mapp-method-value">
              {site.email}
            </a>
          </div>
          <button
            type="button"
            className="os-mapp-icon-btn"
            onClick={copyEmail}
            aria-label={copied ? 'Email copied' : 'Copy email address'}
          >
            <FontAwesomeIcon icon={copied ? faCircleCheck : faCopy} />
          </button>
        </div>
        <div className="os-mapp-method">
          <span className="os-mapp-method-icon" aria-hidden>
            <FontAwesomeIcon icon={faLocationDot} />
          </span>
          <div className="os-mapp-method-copy">
            <p className="os-mapp-method-label">Location</p>
            <p className="os-mapp-method-value">{site.location}</p>
          </div>
        </div>
      </div>

      {contactSocialLinks.length > 0 ? (
        <div className="os-mapp-socials">
          <p className="os-mapp-block-title">Profiles</p>
          <ul className="os-mapp-social-list">
            {contactSocialLinks.map((link) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  className="os-mapp-social-link"
                  target={link.external ? '_blank' : undefined}
                  rel={link.external ? 'noopener noreferrer' : undefined}
                  aria-label={`${link.label}: ${link.handle}`}
                >
                  <span className="os-mapp-social-icon" aria-hidden>
                    <FontAwesomeIcon icon={link.icon} />
                  </span>
                  <span className="os-mapp-social-copy">
                    <span className="os-mapp-social-name">{link.label}</span>
                    <span className="os-mapp-social-handle">{link.handle}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <AnimatePresence mode="wait" initial={false}>
        {succeeded ? (
          <motion.div
            key="success"
            className="os-mapp-success"
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={transition}
            role="status"
            aria-live="polite"
          >
            <span className="os-mapp-success-icon" aria-hidden>
              <FontAwesomeIcon icon={faCircleCheck} />
            </span>
            <h3 className="os-mapp-empty-title">Message sent</h3>
            <p className="os-mapp-empty-desc">
              Thanks for reaching out. I&apos;ll get back to you as soon as I
              can.
            </p>
            <button
              type="button"
              className="os-mapp-cta"
              onClick={resetForm}
            >
              Send another message
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            className="os-mapp-form"
            onSubmit={onSubmit}
            noValidate
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={transition}
            aria-busy={submitting}
          >
            <h3 className="os-mapp-section-title">
              {deliveryConfigured ? 'Send a message' : 'Get in touch'}
            </h3>
            <p className="os-mapp-section-desc">
              {deliveryConfigured
                ? 'Tell me a little about the opportunity or idea.'
                : 'Direct message sending is currently unavailable. Use email instead.'}
            </p>

            {showConfigNotice ? (
              <div
                className="os-mapp-banner os-mapp-banner--notice"
                role="status"
                aria-live="polite"
              >
                <FontAwesomeIcon icon={faCircleExclamation} aria-hidden />
                <div>
                  <p>{contactConfiguration.message}</p>
                  {hasMailtoFallback ? (
                    <a href={mailtoHref} className="os-mapp-banner-link">
                      Email {site.email}
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}

            <Field id={ids.name} label="Full name *" error={errors.name}>
              <input
                id={ids.name}
                name="name"
                type="text"
                autoComplete="name"
                className="os-mapp-input"
                placeholder={contactPlaceholders.name}
                value={values.name}
                onChange={updateField('name')}
                maxLength={contactFormLimits.name.max}
                required
                disabled={submitting}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={
                  errors.name ? `${ids.name}-error` : undefined
                }
              />
            </Field>

            <Field id={ids.email} label="Email address *" error={errors.email}>
              <input
                id={ids.email}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                enterKeyHint="next"
                className="os-mapp-input"
                placeholder={contactPlaceholders.email}
                value={values.email}
                onChange={updateField('email')}
                maxLength={contactFormLimits.email.max}
                required
                disabled={submitting}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? `${ids.email}-error` : undefined
                }
              />
            </Field>

            <Field id={ids.subject} label="Subject *" error={errors.subject}>
              <input
                id={ids.subject}
                name="subject"
                type="text"
                className="os-mapp-input"
                placeholder={contactPlaceholders.subject}
                value={values.subject}
                onChange={updateField('subject')}
                maxLength={contactFormLimits.subject.max}
                required
                disabled={submitting}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={
                  errors.subject ? `${ids.subject}-error` : undefined
                }
              />
            </Field>

            <Field
              id={ids.message}
              label="Message *"
              error={errors.message}
              hint={`${messageLength} / ${messageMax}`}
            >
              <textarea
                id={ids.message}
                name="message"
                className="os-mapp-textarea"
                placeholder={contactPlaceholders.message}
                value={values.message}
                onChange={updateField('message')}
                maxLength={messageMax}
                rows={5}
                required
                disabled={submitting}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message
                    ? `${ids.message}-error`
                    : `${ids.message}-hint`
                }
              />
            </Field>

            {status.kind === 'error' ? (
              <div className="os-mapp-banner os-mapp-banner--error" role="alert">
                <FontAwesomeIcon icon={faCircleExclamation} aria-hidden />
                <div>
                  <p>{status.message}</p>
                  {hasMailtoFallback ? (
                    <a href={mailtoHref} className="os-mapp-banner-link">
                      {status.code === 'not_configured'
                        ? `Email ${site.email}`
                        : 'Or email me directly'}
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div className="os-mapp-form-actions">
              {deliveryConfigured ? (
                <button
                  type="submit"
                  className="os-mapp-cta os-mapp-cta--accent os-mapp-cta--block"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <FontAwesomeIcon
                        icon={faSpinner}
                        className="os-mapp-spin"
                        spin
                        aria-hidden
                      />
                      Sending…
                    </>
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faPaperPlane} aria-hidden />
                      Send Message
                    </>
                  )}
                </button>
              ) : hasMailtoFallback ? (
                <a
                  href={mailtoHref}
                  className="os-mapp-cta os-mapp-cta--accent os-mapp-cta--block"
                >
                  <FontAwesomeIcon icon={faEnvelope} aria-hidden />
                  Email {site.email}
                </a>
              ) : null}
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </MobileAppScroll>
  )
}
