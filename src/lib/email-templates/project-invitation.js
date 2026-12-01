/**
 * Project invitation email: subject, HTML and plain-text bodies.
 *
 * Pure function, no I/O, so it can be tested and previewed directly. Every
 * value that comes from users (names, project title, personal message) is
 * HTML-escaped before it is placed in the markup.
 *
 * The email does not contain the invitation token. Recipients answer the
 * invitation inside HFDIR (notifications bell), where the account email
 * decides who can see it.
 */

const ROLE_LABELS = {
  editor: 'Editor: can view and change project data',
  viewer: 'Viewer: can view project data',
};

const BRAND = {
  name: 'HFDIR',
  accent: '#4338ca',
  accentText: '#ffffff',
  ink: '#0f172a',
  muted: '#64748b',
  line: '#e2e8f0',
  pageBg: '#f1f5f9',
  cardBg: '#ffffff',
  tint: '#eef2ff',
};

/**
 * Escape a value for safe use in HTML text and attribute content.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * @typedef {object} ProjectInvitationInput
 * @property {string} inviterName      Display name of the person who sent the invitation.
 * @property {string} projectTitle     Project the recipient is invited to.
 * @property {'editor' | 'viewer'} role
 * @property {string} [personalMessage]
 * @property {boolean} registered      Whether the recipient already has an HFDIR account.
 * @property {string} appUrl           Absolute base URL of the app, without a trailing slash.
 * @property {string} [recipientName]  Greeting name, when known.
 */

/**
 * Build the invitation email content.
 * @param {ProjectInvitationInput} input
 * @returns {{ subject: string, html: string, text: string }}
 */
export function buildProjectInvitationEmail(input) {
  const inviterName = (input.inviterName || 'A team member').trim();
  const projectTitle = (input.projectTitle || 'a project').trim();
  const roleLabel = ROLE_LABELS[input.role] ?? ROLE_LABELS.viewer;
  const personalMessage = (input.personalMessage ?? '').trim();
  const greeting = input.recipientName?.trim() ? `Hi ${input.recipientName.trim()},` : 'Hello,';
  const appUrl = input.appUrl.replace(/\/+$/, '');

  const subject = `${inviterName} invited you to ${projectTitle} on ${BRAND.name}`;

  const registered = Boolean(input.registered);
  const cta = registered
    ? {
        label: 'Open HFDIR',
        url: `${appUrl}/dashboard`,
        intro:
          'You already have an HFDIR account. Sign in and open the notifications bell at the top of the page to accept or decline this invitation.',
        footnote: 'Use the email address this message was sent to, so the invitation appears in your account.',
      }
    : {
        label: 'Create your account',
        url: `${appUrl}/sign-up`,
        intro: `Create a free HFDIR account with this email address to see the invitation to ${projectTitle}. It will appear in the notifications bell, where you can accept or decline it.`,
        footnote: 'Use the same email address this message was sent to, so the invitation is matched to your account.',
      };

  const e = escapeHtml;

  const messageBlock = personalMessage
    ? `
              <tr>
                <td style="padding:0 40px 8px 40px;">
                  <div style="background:${BRAND.tint};border-left:3px solid ${BRAND.accent};border-radius:8px;padding:16px 18px;">
                    <p style="margin:0 0 6px 0;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:${BRAND.accent};">Message from ${e(inviterName)}</p>
                    <p style="margin:0;font-size:15px;line-height:1.6;color:${BRAND.ink};white-space:pre-line;">${e(personalMessage)}</p>
                  </div>
                </td>
              </tr>`
    : '';

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <title>${e(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background:${BRAND.pageBg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${e(inviterName)} invited you to ${e(projectTitle)}.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.pageBg};padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${BRAND.cardBg};border-radius:16px;overflow:hidden;border:1px solid ${BRAND.line};">
            <tr>
              <td style="padding:28px 40px 20px 40px;">
                <span style="display:inline-block;background:${BRAND.accent};color:${BRAND.accentText};font-weight:700;font-size:14px;letter-spacing:.08em;padding:6px 10px;border-radius:8px;">${e(BRAND.name)}</span>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 40px 0 40px;">
                <p style="margin:0 0 12px 0;font-size:14px;color:${BRAND.muted};">${e(greeting)}</p>
                <h1 style="margin:0 0 14px 0;font-size:24px;line-height:1.3;font-weight:700;color:${BRAND.ink};">
                  ${e(inviterName)} invited you to join <span style="color:${BRAND.accent};">${e(projectTitle)}</span>
                </h1>
                <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:${BRAND.muted};">${e(cta.intro)}</p>
              </td>
            </tr>
${messageBlock}
            <tr>
              <td style="padding:8px 40px 8px 40px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${BRAND.line};border-radius:12px;">
                  <tr>
                    <td style="padding:14px 18px;border-bottom:1px solid ${BRAND.line};font-size:13px;color:${BRAND.muted};width:120px;">Project</td>
                    <td style="padding:14px 18px;border-bottom:1px solid ${BRAND.line};font-size:14px;font-weight:600;color:${BRAND.ink};">${e(projectTitle)}</td>
                  </tr>
                  <tr>
                    <td style="padding:14px 18px;border-bottom:1px solid ${BRAND.line};font-size:13px;color:${BRAND.muted};">Your role</td>
                    <td style="padding:14px 18px;border-bottom:1px solid ${BRAND.line};font-size:14px;color:${BRAND.ink};">${e(roleLabel)}</td>
                  </tr>
                  <tr>
                    <td style="padding:14px 18px;font-size:13px;color:${BRAND.muted};">Invited by</td>
                    <td style="padding:14px 18px;font-size:14px;color:${BRAND.ink};">${e(inviterName)}</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td align="left" style="padding:28px 40px 8px 40px;">
                <a href="${e(cta.url)}" style="display:inline-block;background:${BRAND.accent};color:${BRAND.accentText};text-decoration:none;font-weight:600;font-size:15px;padding:13px 26px;border-radius:10px;">${e(cta.label)}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 40px 32px 40px;">
                <p style="margin:0;font-size:13px;line-height:1.6;color:${BRAND.muted};">${e(cta.footnote)}</p>
              </td>
            </tr>
          </table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
            <tr>
              <td align="center" style="padding:20px 16px 0 16px;font-size:12px;line-height:1.6;color:${BRAND.muted};">
                You received this email because ${e(inviterName)} invited ${e(input.recipientName?.trim() || 'you')} to ${e(projectTitle)} on ${e(BRAND.name)}.
                If you were not expecting this invitation, you can safely ignore this email.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const textLines = [
    greeting,
    '',
    `${inviterName} invited you to join ${projectTitle} on ${BRAND.name}.`,
    '',
    cta.intro,
    '',
    `Project: ${projectTitle}`,
    `Your role: ${roleLabel}`,
    `Invited by: ${inviterName}`,
  ];
  if (personalMessage) {
    textLines.push('', `Message from ${inviterName}:`, personalMessage);
  }
  textLines.push('', `${cta.label}: ${cta.url}`, '', cta.footnote, '', 'If you were not expecting this invitation, you can safely ignore this email.');

  return { subject, html, text: textLines.join('\n') };
}
