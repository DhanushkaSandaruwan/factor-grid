import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectImageType, validateLogo, validateOrganizationName, MAX_LOGO_BYTES } from '@/lib/organization';

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 1, 2]);
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1]);
const WEBP = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);

test('the organization name is trimmed and must not be empty', () => {
  assert.deepEqual(validateOrganizationName('  Altair   Human  Factors '), { ok: true, name: 'Altair Human Factors' });
  assert.equal(validateOrganizationName('   ').ok, false);
});

test('the organization name has a length limit', () => {
  assert.equal(validateOrganizationName('x'.repeat(121)).ok, false);
  assert.equal(validateOrganizationName('x'.repeat(120)).ok, true);
});

test('image type comes from the file content, not its name', () => {
  assert.equal(detectImageType(PNG), 'image/png');
  assert.equal(detectImageType(JPEG), 'image/jpeg');
  assert.equal(detectImageType(WEBP), 'image/webp');
});

test('SVG and other files are refused even when they look like text', () => {
  const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>x</script></svg>');
  assert.equal(detectImageType(svg), null);
  assert.equal(validateLogo(svg).ok, false);
});

test('a logo must be a real image, present, and within the size limit', () => {
  assert.deepEqual(validateLogo(PNG), { ok: true, contentType: 'image/png' });
  assert.equal(validateLogo(new Uint8Array(0)).ok, false);
  const big = new Uint8Array(MAX_LOGO_BYTES + 1);
  big.set(PNG, 0);
  assert.equal(validateLogo(big).ok, false);
});

test('stored binary is converted to plain bytes that a response can send', async () => {
  const { toBuffer } = await import('@/lib/organization');
  assert.ok(Buffer.isBuffer(toBuffer(new Uint8Array([1, 2, 3]))));
  // Shape of a BSON Binary object: read() and length() methods.
  const binaryLike = { length: () => 3, read: () => new Uint8Array([255, 216, 255]) };
  assert.deepEqual([...toBuffer(binaryLike)], [255, 216, 255]);
});

test('the logo source is the uploaded logo when one exists, otherwise the default', async () => {
  const { organizationLogoSrc } = await import('@/lib/organization');
  assert.equal(organizationLogoSrc({ hasLogo: false, logoVersion: 0 }), '/logo-mark.svg');
  assert.equal(organizationLogoSrc({ hasLogo: true, logoVersion: 42 }), '/api/organization/logo?v=42');
});
