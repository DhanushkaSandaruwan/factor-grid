import { NextResponse } from 'next/server';
import { requireCronSecret } from '@/lib/cron-auth';
import { sendDueReminderEmails } from '@/lib/services/scheduled-email-service';

/** Scheduled jobs can take longer than a normal request. */
export const maxDuration = 60;

/**
 * GET/POST /api/cron/reminders — send due-date reminder emails. Run once a
 * day by the scheduler. Requires `Authorization: Bearer <CRON_SECRET>`.
 */
export async function GET(request) {
  const refused = requireCronSecret(request);
  if (refused) return refused;
  try {
    const result = await sendDueReminderEmails();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error('[cron/reminders] failed:', error);
    return NextResponse.json({ error: 'Reminder run failed.' }, { status: 500 });
  }
}

export const POST = GET;
