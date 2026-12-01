import { connectToDatabase } from '@/lib/db';
import { UserProfile } from '@/models/user-profile';
import {
  normalizeEmailPreferences,
  validateEmailPreferencesPatch,
} from '@/lib/email-preferences';

/**
 * Read and change one person's optional email settings. Stored on their
 * profile, so the person who changes them is the only one who can.
 */

/**
 * @param {string} clerkUserId
 * @returns {Promise<Record<string, boolean>>}
 */
export async function getEmailPreferences(clerkUserId) {
  if (!clerkUserId) return normalizeEmailPreferences(null);
  await connectToDatabase();
  const profile = await UserProfile.findOne({ clerkUserId }).select('emailPreferences').lean();
  return normalizeEmailPreferences(profile?.emailPreferences);
}

/**
 * @param {string} clerkUserId
 * @param {unknown} body
 * @returns {Promise<{ok: true, preferences: Record<string, boolean>} | {ok: false, error: string, code?: string}>}
 */
export async function updateEmailPreferences(clerkUserId, body) {
  const parsed = validateEmailPreferencesPatch(body);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  await connectToDatabase();
  const $set = Object.fromEntries(
    Object.entries(parsed.values).map(([key, value]) => [`emailPreferences.${key}`, value]),
  );
  const profile = await UserProfile.findOneAndUpdate({ clerkUserId }, { $set }, { new: true })
    .select('emailPreferences')
    .lean();
  if (!profile) {
    return { ok: false, error: 'Finish setting up your profile before changing email settings.', code: 'no_profile' };
  }
  return { ok: true, preferences: normalizeEmailPreferences(profile.emailPreferences) };
}
