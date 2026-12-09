import { contactFormLimits } from '../../data/contact'
import type { ContactPayload } from '../../services/contactSubmission'

export type ContactFormValues = ContactPayload
export type ContactFieldErrors = Partial<Record<keyof ContactFormValues, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const emptyContactValues: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

export function trimContactValues(values: ContactFormValues): ContactFormValues {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    subject: values.subject.trim(),
    message: values.message.trim(),
  }
}

/** Shared contact form validation used by desktop and mobile Contact UIs. */
export function validateContactForm(values: ContactFormValues): ContactFieldErrors {
  const next: ContactFieldErrors = {}
  const { name, email, subject, message } = trimContactValues(values)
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
