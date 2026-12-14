/**
 * Contact form submission boundary.
 *
 * Delivers messages through the EmailJS browser SDK when
 * `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and
 * `VITE_EMAILJS_PUBLIC_KEY` are set. When any credential is missing,
 * returns a clear not-configured failure — never pretends success.
 *
 * Template parameters match the EmailJS dashboard placeholders:
 * `to_name`, `from_name`, `from_email`, `reply_to`, `subject`, `message`.
 * Recipient address is controlled by the EmailJS template — visitors
 * cannot choose a recipient.
 *
 * Before public deployment, set EmailJS dashboard allowed origins and
 * sending limits appropriately. Prefer a portfolio-specific template
 * body (not the EmailJS default “Best wishes, EmailJS team” copy).
 */

import emailjs, { EmailJSResponseStatus } from '@emailjs/browser'
import { site } from '../data/site'

export type ContactPayload = {
  name: string
  email: string
  subject: string
  message: string
}

export type ContactSubmitCode =
  | 'not_configured'
  | 'network'
  | 'server'
  | 'invalid'
  | 'unknown'

export type ContactSubmitResult =
  | { ok: true }
  | { ok: false; code: ContactSubmitCode; message: string }

/** Shared visitor-facing copy when EmailJS env is incomplete. */
export const CONTACT_NOT_CONFIGURED_MESSAGE =
  'Message delivery is not connected yet. Please email me directly instead.'

type EmailJsConfig = {
  serviceId: string
  templateId: string
  publicKey: string
}

export type ContactConfigurationStatus =
  | { configured: true }
  | { configured: false; message: string }

function readPublicEnv(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function readEmailJsConfig(): EmailJsConfig | null {
  // Static `import.meta.env.VITE_*` access is required. Vite does not inline
  // dynamic keys such as `import.meta.env[name]` in production builds.
  const serviceId = readPublicEnv(import.meta.env.VITE_EMAILJS_SERVICE_ID)
  const templateId = readPublicEnv(import.meta.env.VITE_EMAILJS_TEMPLATE_ID)
  const publicKey = readPublicEnv(import.meta.env.VITE_EMAILJS_PUBLIC_KEY)

  if (!serviceId || !templateId || !publicKey) return null

  return { serviceId, templateId, publicKey }
}

/**
 * Build-time EmailJS readiness. Values are never returned — only whether
 * all required `VITE_EMAILJS_*` variables are non-empty.
 */
export function getContactConfigurationStatus(): ContactConfigurationStatus {
  if (readEmailJsConfig() !== null) {
    return { configured: true }
  }

  return {
    configured: false,
    message: CONTACT_NOT_CONFIGURED_MESSAGE,
  }
}

/** True when EmailJS credentials are configured for the build. */
export function isContactEndpointConfigured(): boolean {
  return readEmailJsConfig() !== null
}

/**
 * Maps Contact form fields onto the EmailJS template variables in use
 * by template `template_ycbxycg` (and the recommended portfolio template).
 */
function buildTemplateParams(payload: ContactPayload) {
  return {
    to_name: site.name,
    from_name: payload.name,
    from_email: payload.email,
    reply_to: payload.email,
    subject: payload.subject,
    message: payload.message,
  }
}

export async function submitContactMessage(
  payload: ContactPayload,
): Promise<ContactSubmitResult> {
  const config = readEmailJsConfig()
  if (!config) {
    return {
      ok: false,
      code: 'not_configured',
      message: CONTACT_NOT_CONFIGURED_MESSAGE,
    }
  }

  const templateParams = buildTemplateParams(payload)

  try {
    const response = await emailjs.send(
      config.serviceId,
      config.templateId,
      templateParams,
      { publicKey: config.publicKey },
    )

    if (response.status === 200) {
      return { ok: true }
    }

    return {
      ok: false,
      code: 'server',
      message:
        'The contact service is temporarily unavailable. Please try again or email me directly.',
    }
  } catch (error) {
    if (error instanceof EmailJSResponseStatus) {
      // 4xx from EmailJS often means account/service config (e.g. Gmail reconnect),
      // rate limits, or blocked origins — not visitor form mistakes.
      if (error.status === 400 || error.status === 422) {
        return {
          ok: false,
          code: 'invalid',
          message:
            'The message could not be accepted. Check your details and try again.',
        }
      }

      if (error.status === 429) {
        return {
          ok: false,
          code: 'server',
          message:
            'Too many messages were sent recently. Please wait a moment and try again, or email me directly.',
        }
      }

      return {
        ok: false,
        code: 'server',
        message:
          'The contact service is temporarily unavailable. Please try again or email me directly.',
      }
    }

    if (typeof error === 'string') {
      return {
        ok: false,
        code: 'unknown',
        message:
          'The contact service could not send your message. Please try again or email me directly.',
      }
    }

    return {
      ok: false,
      code: 'network',
      message:
        'Could not reach the contact service. Check your connection and try again, or email me directly.',
    }
  }
}
