import { connectToDatabase } from '@/lib/db';
import { OrganizationSettings } from '@/models/organization-settings';
import { isDeploymentAdmin } from './admin-service';
import { toBuffer, validateLogo, validateOrganizationName } from '@/lib/organization';

const ORG_ID = 'organization';

/**
 * Name, and whether a logo exists, for everyone. The logo bytes are not read here.
 * @returns {Promise<{ name: string, hasLogo: boolean, logoVersion: number }>}
 */
export async function getOrganizationInfo() {
  await connectToDatabase();
  const doc = await OrganizationSettings.findById(ORG_ID).select('name logo.contentType logo.updatedAt').lean();
  return {
    name: doc?.name ?? '',
    hasLogo: Boolean(doc?.logo?.contentType),
    logoVersion: doc?.logo?.updatedAt ? new Date(doc.logo.updatedAt).getTime() : 0,
  };
}

/** @returns {Promise<{ data: Buffer, contentType: string } | null>} */
export async function getOrganizationLogo() {
  await connectToDatabase();
  const doc = await OrganizationSettings.findById(ORG_ID).select('logo').lean();
  if (!doc?.logo?.data || !doc.logo.contentType) return null;
  return { data: toBuffer(doc.logo.data), contentType: doc.logo.contentType };
}

/**
 * @returns {Promise<{ok: true, name: string} | {ok: false, code: 'forbidden'|'invalid', error?: string}>}
 */
export async function setOrganizationName(userId, value) {
  if (!(await isDeploymentAdmin(userId))) return { ok: false, code: 'forbidden' };
  const checked = validateOrganizationName(value);
  if (!checked.ok) return { ok: false, code: 'invalid', error: checked.error };
  await connectToDatabase();
  await OrganizationSettings.findByIdAndUpdate(ORG_ID, { $set: { name: checked.name } }, { upsert: true });
  return { ok: true, name: checked.name };
}

/**
 * @param {string} userId
 * @param {Uint8Array} bytes
 * @returns {Promise<{ok: true} | {ok: false, code: 'forbidden'|'invalid', error?: string}>}
 */
export async function setOrganizationLogo(userId, bytes) {
  if (!(await isDeploymentAdmin(userId))) return { ok: false, code: 'forbidden' };
  const checked = validateLogo(bytes);
  if (!checked.ok) return { ok: false, code: 'invalid', error: checked.error };
  await connectToDatabase();
  await OrganizationSettings.findByIdAndUpdate(
    ORG_ID,
    { $set: { logo: { data: Buffer.from(bytes), contentType: checked.contentType, updatedAt: new Date() } } },
    { upsert: true },
  );
  return { ok: true };
}

/** @returns {Promise<{ok: true} | {ok: false, code: 'forbidden'}>} */
export async function removeOrganizationLogo(userId) {
  if (!(await isDeploymentAdmin(userId))) return { ok: false, code: 'forbidden' };
  await connectToDatabase();
  await OrganizationSettings.updateOne({ _id: ORG_ID }, { $unset: { logo: '' } });
  return { ok: true };
}
