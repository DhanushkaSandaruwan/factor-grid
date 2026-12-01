import { NextResponse } from 'next/server';
import { requireCronSecret } from '@/lib/cron-auth';
import { sendWeeklyDigests } from '@/lib/services/scheduled-email-service';

/** Scheduled jobs can take longer than a normal request. */
export const maxDuration = 60;

/**
 * GET/POST /api/cron/digest — send the weekly project digest. Run once a
 * week by the scheduler. Requires `Authorization: Bearer <CRON_SECRET>`.
 */
export async function GET(request) {
  const refused = requireCronSecret(request);
  if (refused) return refused;
  try {
    const result = await sendWeeklyDigests();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error('[cron/digest] failed:', error);
    return NextResponse.json({ error: 'Digest run failed.' }, { status: 500 });
  }
}

export const POST = GET;
