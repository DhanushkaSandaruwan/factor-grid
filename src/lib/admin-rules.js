/**
 * Who becomes the deployment administrator when nobody holds the role yet:
 * the person whose profile was created first (the person who set up the
 * installation). Pure function.
 * @param {{ clerkUserId: string, createdAt: Date | string }[]} profiles
 * @returns {string | null}
 */
export function earliestProfileUserId(profiles) {
  let first = null;
  for (const profile of profiles ?? []) {
    if (!profile?.clerkUserId) continue;
    const time = new Date(profile.createdAt).getTime();
    if (Number.isNaN(time)) continue;
    if (!first || time < first.time) first = { id: profile.clerkUserId, time };
  }
  return first ? first.id : null;
}
