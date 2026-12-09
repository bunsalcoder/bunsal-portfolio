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
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  useId,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from 'react'
import profileDark from '../../../assets/profile.jpg'
import profileLight from '../../../assets/profile-light.jpg'
import {
  contactEyebrow,
  contactFormLimits,
  contactHeading,
  contactInvitation,
  contactPlaceholders,
  contactSocialLinks,
  contactSubtitle,
  contactTitle,
} from '../../../data/contact'
import { site } from '../../../data/site'
import { useNotifications } from '../../../os/NotificationContext'
import {
  getContactConfigurationStatus,
  submitContactMessage,
  type ContactPayload,
} from '../../../services/contactSubmission'
import Window from '../shell/Window'

const contactConfiguration = getContactConfigurationStatus()
const mailtoHref = site.social.email.trim()
const hasMailtoFallback = mailtoHref.length > 0

type FormValues = ContactPayload

type FieldErrors = Partial<Record<keyof FormValues, string>>

type FormStatus =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success' }
  | { kind: 'error'; message: string; code?: string }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const emptyValues: FormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

function trimValues(values: FormValues): FormValues {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    subject: values.subject.trim(),
    message: values.message.trim(),
  }
}

function validateForm(values: FormValues): FieldErrors {
  const next: FieldErrors = {}
  const { name, email, subject, message } = trimValues(values)
  const limits = contactFormLimits

  if (!name) {
    next.name = 'Full name is required.'
  } else if (name.length < limits.name.min) {
    next.name = `Name must be at least ${limits.name.min} characters.`
  } else if (name.length > limits.name.max) {
    next.name = `Name must be ${limits.name.max} characters or fewer.`
  }

  if (!email) {
    next.email = 'Email address is required.'
  } else if (email.length > limits.email.max) {
    next.email = `Email must be ${limits.email.max} characters or fewer.`
  } else if (!EMAIL_PATTERN.test(email)) {
    next.email = 'Enter a valid email address.'
  }

  if (!subject) {
    next.subject = 'Subject is required.'
  } else if (subject.length < limits.subject.min) {
    next.subject = `Subject must be at least ${limits.subject.min} characters.`
  } else if (subject.length > limits.subject.max) {
    next.subject = `Subject must be ${limits.subject.max} characters or fewer.`
  }

  if (!message) {
    next.message = 'Message is required.'
  } else if (message.length < limits.message.min) {
    next.message = `Message must be at least ${limits.message.min} characters.`
  } else if (message.length > limits.message.max) {
    next.message = `Message must be ${limits.message.max} characters or fewer.`
  }

  return next
}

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
    <div className={`contact-field ${error ? 'contact-field--invalid' : ''}`}>
      <label className="contact-label" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint && !error ? (
        <p id={hintId} className="contact-hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="contact-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default function ContactApp() {
  const formId = useId()
  const reducedMotion = useReducedMotion()
  const { push: pushNotification } = useNotifications()
  const [values, setValues] = useState<FormValues>(emptyValues)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<FormStatus>({ kind: 'idle' })
  const [copied, setCopied] = useState(false)
  const [touched, setTouched] = useState(false)

  const ids = {
    name: `${formId}-name`,
    email: `${formId}-email`,
    subject: `${formId}-subject`,
    message: `${formId}-message`,
  }

  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const }

  const updateField =
    (key: keyof FormValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value
      setValues((prev) => ({ ...prev, [key]: value }))
      if (touched || errors[key]) {
        setErrors((prev) => {
          const next = { ...prev }
          const draft = { ...values, [key]: value }
          const fieldError = validateForm(draft)[key]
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
    setValues(emptyValues)
    setErrors({})
    setTouched(false)
    setStatus({ kind: 'idle' })
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status.kind === 'submitting') return

    // Delivery is unavailable — keep the pre-submit notice as the path,
    // and never call EmailJS when credentials are missing.
    if (!contactConfiguration.configured) return

    setTouched(true)

    const nextErrors = validateForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatus({ kind: 'idle' })
      return
    }

    const payload = trimValues(values)
    setStatus({ kind: 'submitting' })
    // One submit attempt → at most one notification (stable id per attempt).
    const eventId = crypto.randomUUID()

    try {
      const result = await submitContactMessage(payload)
      if (result.ok) {
        setValues(emptyValues)
        setErrors({})
        setTouched(false)
        setStatus({ kind: 'success' })
        // Notify only after EmailJS acceptance — never include form fields.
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
      setStatus({
        kind: 'error',
        message,
        code: 'unknown',
      })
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
    <Window
      id="contact"
      bodyClassName="flex min-h-0 flex-col overflow-hidden p-0"
    >
      <div className="contact-shell">
        <header className="contact-header">
          <div className="contact-header-copy">
            <p className="contact-eyebrow">{contactEyebrow}</p>
            <h2 className="contact-title">{contactHeading}</h2>
            <p className="contact-subtitle">{contactSubtitle}</p>
          </div>
        </header>

        <div className="contact-body">
          <aside className="contact-profile" aria-label="Contact profile">
            <div className="contact-identity">
              <div className="contact-avatar">
                <img
                  src={profileDark}
                  alt={`${site.name} — profile`}
                  className="profile-photo contact-avatar-img contact-avatar-img--dark"
                />
                <img
                  src={profileLight}
                  alt=""
                  aria-hidden
                  className="profile-photo contact-avatar-img contact-avatar-img--light"
                />
              </div>
              <div className="contact-identity-copy">
                <h3 className="contact-name">{site.name}</h3>
                <p className="contact-role">{contactTitle}</p>
                {site.status ? (
                  <p className="contact-status">
                    <span className="contact-status-dot" aria-hidden />
                    {site.status}
                  </p>
                ) : null}
              </div>
            </div>

            <p className="contact-invite">{contactInvitation}</p>

            <div className="contact-methods">
              <div className="contact-method">
                <span className="contact-method-icon" aria-hidden>
                  <FontAwesomeIcon icon={faEnvelope} />
                </span>
                <div className="contact-method-copy">
                  <p className="contact-method-label">Email</p>
                  <a
                    href={site.social.email}
                    className="contact-method-value"
                  >
                    {site.email}
                  </a>
                </div>
                <button
                  type="button"
                  className="contact-copy"
                  onClick={copyEmail}
                  aria-label={copied ? 'Email copied' : 'Copy email address'}
                >
                  <FontAwesomeIcon icon={copied ? faCircleCheck : faCopy} />
                </button>
              </div>

              <div className="contact-method">
                <span className="contact-method-icon" aria-hidden>
                  <FontAwesomeIcon icon={faLocationDot} />
                </span>
                <div className="contact-method-copy">
                  <p className="contact-method-label">Location</p>
                  <p className="contact-method-value">{site.location}</p>
                </div>
              </div>
            </div>

            {contactSocialLinks.length > 0 ? (
              <div className="contact-socials">
                <p className="contact-socials-label">Profiles</p>
                <ul className="contact-social-list">
                  {contactSocialLinks.map((link) => (
                    <li key={link.id}>
                      <a
                        href={link.href}
                        className="contact-social-link"
                        target={link.external ? '_blank' : undefined}
                        rel={link.external ? 'noopener noreferrer' : undefined}
                        aria-label={`${link.label}: ${link.handle}`}
                      >
                        <span className="contact-social-icon" aria-hidden>
                          <FontAwesomeIcon icon={link.icon} />
                        </span>
                        <span className="contact-social-copy">
                          <span className="contact-social-name">
                            {link.label}
                          </span>
                          <span className="contact-social-handle">
                            {link.handle}
                          </span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>

          <section className="contact-form-panel" aria-label="Message form">
            <AnimatePresence mode="wait" initial={false}>
              {succeeded ? (
                <motion.div
                  key="success"
                  className="contact-success"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={transition}
                  role="status"
                  aria-live="polite"
                >
                  <span className="contact-success-icon" aria-hidden>
                    <FontAwesomeIcon icon={faCircleCheck} />
                  </span>
                  <h3 className="contact-success-title">Message sent</h3>
                  <p className="contact-success-copy">
                    Thanks for reaching out. I&apos;ll get back to you as soon
                    as I can.
                  </p>
                  <button
                    type="button"
                    className="contact-secondary-btn"
                    onClick={resetForm}
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  className="contact-form"
                  onSubmit={onSubmit}
                  noValidate
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={transition}
                  aria-busy={submitting}
                >
                  <div className="contact-form-intro">
                    <h3 className="contact-form-heading">
                      {deliveryConfigured
                        ? 'Send a message'
                        : 'Get in touch'}
                    </h3>
                    <p className="contact-form-desc">
                      {deliveryConfigured
                        ? 'Tell me a little about the opportunity or idea. Required fields are marked.'
                        : 'Direct message sending is currently unavailable. Use email to reach me instead.'}
                    </p>
                  </div>

                  {showConfigNotice ? (
                    <div
                      className="contact-banner contact-banner--notice"
                      role="status"
                      aria-live="polite"
                    >
                      <FontAwesomeIcon icon={faCircleExclamation} />
                      <div className="contact-banner-copy">
                        <p>{contactConfiguration.message}</p>
                        {hasMailtoFallback ? (
                          <a
                            href={mailtoHref}
                            className="contact-banner-link"
                          >
                            Email {site.email}
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ) : null}

                  <div className="contact-form-grid">
                    <Field id={ids.name} label="Full name *" error={errors.name}>
                      <input
                        id={ids.name}
                        name="name"
                        type="text"
                        autoComplete="name"
                        className="contact-input"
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

                    <Field
                      id={ids.email}
                      label="Email address *"
                      error={errors.email}
                    >
                      <input
                        id={ids.email}
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        className="contact-input"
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

                    <Field
                      id={ids.subject}
                      label="Subject *"
                      error={errors.subject}
                    >
                      <input
                        id={ids.subject}
                        name="subject"
                        type="text"
                        className="contact-input"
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
                        className="contact-textarea"
                        placeholder={contactPlaceholders.message}
                        value={values.message}
                        onChange={updateField('message')}
                        maxLength={messageMax}
                        rows={6}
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
                  </div>

                  {status.kind === 'error' ? (
                    <div className="contact-banner contact-banner--error" role="alert">
                      <FontAwesomeIcon icon={faCircleExclamation} />
                      <div className="contact-banner-copy">
                        <p>{status.message}</p>
                        {hasMailtoFallback ? (
                          <a
                            href={mailtoHref}
                            className="contact-banner-link"
                          >
                            {status.code === 'not_configured'
                              ? `Email ${site.email}`
                              : 'Or email me directly'}
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ) : null}

                  <div className="contact-form-actions">
                    {deliveryConfigured ? (
                      <button
                        type="submit"
                        className="contact-submit"
                        disabled={submitting}
                      >
                        {submitting ? (
                          <>
                            <FontAwesomeIcon
                              icon={faSpinner}
                              className="contact-submit-spinner"
                              spin
                            />
                            Sending…
                          </>
                        ) : (
                          <>
                            <FontAwesomeIcon icon={faPaperPlane} />
                            Send Message
                          </>
                        )}
                      </button>
                    ) : hasMailtoFallback ? (
                      <a href={mailtoHref} className="contact-submit">
                        <FontAwesomeIcon icon={faEnvelope} />
                        Email {site.email}
                      </a>
                    ) : null}
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </section>
        </div>
      </div>
    </Window>
  )
}
