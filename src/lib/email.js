import { Resend } from 'resend';

/**
 * Transactional email module backed by Resend.
 *
 * This module is intentionally generic: it knows how to deliver an email and
 * nothing about what the email says. Message templates and the code that
 * decides when to send live with the features that need them.
 *
 * Configuration is read lazily from the environment, so the app keeps working
 * when email is not configured yet. Sending then fails with an explicit
 * EmailError instead of an opaque SDK failure.
 *
 *   RESEND_API_KEY   Resend API key (required to send).
 *   EMAIL_FROM       Default sender, e.g. "HFDIR <noreply@yourdomain.com>" (required to send).
 *   EMAIL_REPLY_TO   Optional default reply-to address.
 *
 * @see https://resend.com/docs/send-with-nodejs
 */

/** Pragmatic address check. Resend does the strict validation on send. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Maximum recipients per call, keeps a single send bounded. */
const MAX_RECIPIENTS = 50;

export class EmailError extends Error {
  /**
   * @param {string} message
   * @param {{ cause?: unknown, code?: string }} [options]
   */
  constructor(message, options = {}) {
    super(message, options.cause ? { cause: options.cause } : undefined);
    this.name = 'EmailError';
    this.code = options.code ?? 'EMAIL_ERROR';
  }
}

/**
 * Read the email configuration from the environment.
 * @returns {{ apiKey: string, from: string, replyTo: string }}
 */
export function readEmailConfig() {
  return {
    apiKey: (process.env.RESEND_API_KEY ?? '').trim(),
    from: (process.env.EMAIL_FROM ?? '').trim(),
    replyTo: (process.env.EMAIL_REPLY_TO ?? '').trim(),
  };
}

/**
 * Whether the minimum settings to send email are present.
 * @returns {boolean}
 */
export function isEmailConfigured() {
  const { apiKey, from } = readEmailConfig();
  return Boolean(apiKey && from);
}

/**
 * Normalise one address or a list of addresses: trim, drop blanks, remove
 * duplicates, and reject anything that does not look like an email.
 * @param {string | string[]} value
 * @returns {string[]}
 * @throws {EmailError} when no valid address is given or the list is too long.
 */
export function normalizeRecipients(value) {
  const list = Array.isArray(value) ? value : [value];
  const cleaned = [...new Set(list.map((item) => String(item ?? '').trim()).filter(Boolean))];

  if (cleaned.length === 0) {
    throw new EmailError('At least one recipient is required.', { code: 'EMAIL_NO_RECIPIENT' });
  }
  if (cleaned.length > MAX_RECIPIENTS) {
    throw new EmailError(`A single email can have at most ${MAX_RECIPIENTS} recipients.`, {
      code: 'EMAIL_TOO_MANY_RECIPIENTS',
    });
  }
  const invalid = cleaned.find((address) => !EMAIL_PATTERN.test(address));
  if (invalid) {
    throw new EmailError(`Invalid email address: ${invalid}`, { code: 'EMAIL_INVALID_ADDRESS' });
  }
  return cleaned;
}

// Cache the client across hot reloads / serverless invocations, mirroring src/lib/r2.js.
const clientCache = global._resendClientCache || (global._resendClientCache = { client: null, apiKey: '' });

/**
 * Get the shared Resend client.
 * @returns {Resend}
 * @throws {EmailError} when RESEND_API_KEY is missing.
 */
function getResendClient() {
  const { apiKey } = readEmailConfig();
  if (!apiKey) {
    throw new EmailError('Email is not configured. Set RESEND_API_KEY and EMAIL_FROM.', {
      code: 'EMAIL_NOT_CONFIGURED',
    });
  }
  // Rebuild the client if the key changed (e.g. rotated without a restart).
  if (!clientCache.client || clientCache.apiKey !== apiKey) {
    clientCache.client = new Resend(apiKey);
    clientCache.apiKey = apiKey;
  }
  return clientCache.client;
}

/**
 * @typedef {object} SendEmailInput
 * @property {string | string[]} to             Recipient address(es).
 * @property {string} subject                   Subject line (required).
 * @property {string} [html]                    HTML body.
 * @property {string} [text]                    Plain-text body. Send at least one of html or text.
 * @property {string} [replyTo]                 Overrides EMAIL_REPLY_TO for this message.
 * @property {string} [from]                    Overrides EMAIL_FROM for this message.
 * @property {{ name: string, value: string }[]} [tags]  Tags for filtering in the Resend dashboard.
 */

/**
 * Send one transactional email.
 *
 * @param {SendEmailInput} input
 * @returns {Promise<{ id: string }>} The Resend message id.
 * @throws {EmailError} on invalid input, missing configuration, or a Resend API failure.
 */
export async function sendEmail(input) {
  const config = readEmailConfig();
  const subject = String(input?.subject ?? '').trim();
  if (!subject) {
    throw new EmailError('Email subject is required.', { code: 'EMAIL_NO_SUBJECT' });
  }
  if (!input.html && !input.text) {
    throw new EmailError('Email needs an html or text body.', { code: 'EMAIL_NO_BODY' });
  }

  const to = normalizeRecipients(input.to);
  const from = (input.from ?? config.from).trim();
  if (!from) {
    throw new EmailError('Email is not configured. Set EMAIL_FROM.', { code: 'EMAIL_NOT_CONFIGURED' });
  }

  const replyTo = (input.replyTo ?? config.replyTo).trim();
  const client = getResendClient();

  let response;
  try {
    response = await client.emails.send({
      from,
      to,
      subject,
      ...(input.html ? { html: input.html } : {}),
      ...(input.text ? { text: input.text } : {}),
      ...(replyTo ? { replyTo } : {}),
      ...(input.tags?.length ? { tags: input.tags } : {}),
    });
  } catch (cause) {
    throw new EmailError('Could not reach the email service.', { cause, code: 'EMAIL_NETWORK' });
  }

  if (response.error) {
    throw new EmailError(`Email was not sent: ${response.error.message}`, {
      cause: response.error,
      code: response.error.name ?? 'EMAIL_REJECTED',
    });
  }
  return { id: response.data.id };
}
