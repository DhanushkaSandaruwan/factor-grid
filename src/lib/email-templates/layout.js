/**
 * Shared HTML and plain-text layout for HFDIR notification emails. Templates
 * describe their content as a list of blocks; this module renders them with
 * the same look as the invitation email, escaping every value.
 *
 * Block types:
 *   { type: 'paragraph', text }
 *   { type: 'message', label, text }                 quoted message
 *   { type: 'rows', rows: [{ label, value }] }       key/value table
 *   { type: 'list', title, items: string[] }         bulleted list with a heading
 */

import { escapeHtml } from './escape';

const BRAND = {
  name: 'HFDIR',
  accent: '#4338ca',
  ink: '#0f172a',
  muted: '#64748b',
  line: '#e2e8f0',
  pageBg: '#f1f5f9',
  tint: '#eef2ff',
};

function renderBlockHtml(block) {
  const e = escapeHtml;
  switch (block.type) {
    case 'paragraph':
      return `<p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:${BRAND.ink};">${e(block.text)}</p>`;
    case 'message':
      return `<div style="background:${BRAND.tint};border-left:3px solid ${BRAND.accent};border-radius:8px;padding:16px 18px;margin:0 0 16px 0;">
                <p style="margin:0 0 6px 0;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:${BRAND.accent};">${e(block.label)}</p>
                <p style="margin:0;font-size:15px;line-height:1.6;color:${BRAND.ink};white-space:pre-line;">${e(block.text)}</p>
              </div>`;
    case 'rows':
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${BRAND.line};border-radius:12px;margin:0 0 16px 0;">
                ${block.rows
                  .map(
                    (row, index, all) => `<tr>
                  <td style="padding:12px 16px;${index < all.length - 1 ? `border-bottom:1px solid ${BRAND.line};` : ''}font-size:13px;color:${BRAND.muted};width:130px;">${e(row.label)}</td>
                  <td style="padding:12px 16px;${index < all.length - 1 ? `border-bottom:1px solid ${BRAND.line};` : ''}font-size:14px;font-weight:600;color:${BRAND.ink};">${e(row.value)}</td>
                </tr>`,
                  )
                  .join('')}
              </table>`;
    case 'list':
      return `<div style="margin:0 0 18px 0;">
                ${block.title ? `<p style="margin:0 0 8px 0;font-size:13px;font-weight:600;color:${BRAND.ink};">${e(block.title)}</p>` : ''}
                <ul style="margin:0;padding-left:20px;font-size:14px;line-height:1.7;color:${BRAND.ink};">
                  ${block.items.map((item) => `<li>${e(item)}</li>`).join('')}
                </ul>
              </div>`;
    default:
      return '';
  }
}

/**
 * @typedef {object} EmailLayoutInput
 * @property {string} subject
 * @property {string} greeting
 * @property {string} heading
 * @property {Array<object>} blocks
 * @property {{ label: string, url: string }} [cta]
 * @property {string} footer
 */

/**
 * Render the HTML document.
 * @param {EmailLayoutInput} input
 * @returns {string}
 */
export function renderEmailHtml(input) {
  const e = escapeHtml;
  const cta = input.cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 0 0;"><tr><td>
         <a href="${e(input.cta.url)}" style="display:inline-block;background:${BRAND.accent};color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:13px 26px;border-radius:10px;">${e(input.cta.label)}</a>
       </td></tr></table>`
    : '';

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <title>${e(input.subject)}</title>
  </head>
  <body style="margin:0;padding:0;background:${BRAND.pageBg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.pageBg};padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid ${BRAND.line};">
            <tr>
              <td style="padding:28px 40px 20px 40px;">
                <span style="display:inline-block;background:${BRAND.accent};color:#ffffff;font-weight:700;font-size:14px;letter-spacing:.08em;padding:6px 10px;border-radius:8px;">${e(BRAND.name)}</span>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 40px 32px 40px;">
                <p style="margin:0 0 12px 0;font-size:14px;color:${BRAND.muted};">${e(input.greeting)}</p>
                <h1 style="margin:0 0 18px 0;font-size:22px;line-height:1.3;font-weight:700;color:${BRAND.ink};">${e(input.heading)}</h1>
                ${input.blocks.map(renderBlockHtml).join('\n')}
                ${cta}
              </td>
            </tr>
          </table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
            <tr>
              <td align="center" style="padding:20px 16px 0 16px;font-size:12px;line-height:1.6;color:${BRAND.muted};">${e(input.footer)}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/**
 * Render the plain-text alternative of the same content.
 * @param {EmailLayoutInput} input
 * @returns {string}
 */
export function renderEmailText(input) {
  const lines = [input.greeting, '', input.heading, ''];
  for (const block of input.blocks) {
    switch (block.type) {
      case 'paragraph':
        lines.push(block.text, '');
        break;
      case 'message':
        lines.push(`${block.label}:`, block.text, '');
        break;
      case 'rows':
        for (const row of block.rows) lines.push(`${row.label}: ${row.value}`);
        lines.push('');
        break;
      case 'list':
        if (block.title) lines.push(block.title);
        for (const item of block.items) lines.push(`  - ${item}`);
        lines.push('');
        break;
      default:
        break;
    }
  }
  if (input.cta) lines.push(`${input.cta.label}: ${input.cta.url}`, '');
  lines.push(input.footer);
  return lines.join('\n');
}

/**
 * Build both bodies from one input.
 * @param {EmailLayoutInput} input
 * @returns {{ subject: string, html: string, text: string }}
 */
export function renderEmail(input) {
  return { subject: input.subject, html: renderEmailHtml(input), text: renderEmailText(input) };
}
