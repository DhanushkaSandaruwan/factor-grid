/**
 * Organization name and logo: validation rules. Pure functions, no I/O.
 */

export const MAX_ORGANIZATION_NAME = 120;
export const MAX_LOGO_BYTES = 2 * 1024 * 1024;
/** Human-readable form of the logo limit, for messages. */
export const MAX_LOGO_LABEL = '2 MB';

/**
 * @param {unknown} value
 * @returns {{ ok: true, name: string } | { ok: false, error: string }}
 */
export function validateOrganizationName(value) {
  const name = String(value ?? '').trim().replace(/\s+/g, ' ');
  if (!name) return { ok: false, error: 'Enter the organization name.' };
  if (name.length > MAX_ORGANIZATION_NAME) {
    return { ok: false, error: `The name must be ${MAX_ORGANIZATION_NAME} characters or fewer.` };
  }
  return { ok: true, name };
}

/**
 * Work out the image type from the first bytes of the file. The file name and
 * the browser's declared type are not trusted.
 * @param {Uint8Array} bytes
 * @returns {'image/png' | 'image/jpeg' | 'image/webp' | null}
 */
export function detectImageType(bytes) {
  if (!bytes || bytes.length < 12) return null;
  const ascii = (start, end) => String.fromCharCode(...bytes.slice(start, end));
  if (bytes[0] === 0x89 && ascii(1, 4) === 'PNG') return 'image/png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  return null;
}

/**
 * @param {Uint8Array} bytes
 * @returns {{ ok: true, contentType: string } | { ok: false, error: string }}
 */
export function validateLogo(bytes) {
  if (!bytes || bytes.length === 0) return { ok: false, error: 'Choose an image file.' };
  if (bytes.length > MAX_LOGO_BYTES) return { ok: false, error: `The logo must be ${MAX_LOGO_LABEL} or smaller.` };
  const contentType = detectImageType(bytes);
  if (!contentType) return { ok: false, error: 'Use a PNG, JPEG or WebP image.' };
  return { ok: true, contentType };
}

/**
 * MongoDB returns binary fields as BSON Binary objects, which a browser
 * response cannot send. Convert them to plain bytes.
 * @param {unknown} value
 * @returns {Buffer}
 */
export function toBuffer(value) {
  if (Buffer.isBuffer(value)) return value;
  if (value instanceof Uint8Array) return Buffer.from(value);
  if (value && typeof value.length === 'function' && typeof value.read === 'function') {
    return Buffer.from(value.read(0, value.length()));
  }
  return Buffer.from(value?.buffer ?? []);
}

/**
 * Where the organization logo comes from: the uploaded image when there is one,
 * otherwise the bundled default. The version in the URL changes on every upload,
 * so browsers fetch the new image.
 * @param {{ hasLogo: boolean, logoVersion: number }} info
 * @returns {string}
 */
export function organizationLogoSrc(info) {
  return info?.hasLogo ? `/api/organization/logo?v=${info.logoVersion}` : '/logo-mark.svg';
}
