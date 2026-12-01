import { NextResponse } from 'next/server';

/**
 * Guard for scheduled-job endpoints. The scheduler sends
 * `Authorization: Bearer <CRON_SECRET>`. Returns a response to send back when
 * the request must be refused, or null when it may run.
 * @param {Request} request
 * @returns {NextResponse | null}
 */
export function requireCronSecret(request) {
  const secret = (process.env.CRON_SECRET ?? '').trim();
  if (!secret) {
    return NextResponse.json({ error: 'CRON_SECRET is not configured.' }, { status: 503 });
  }
  const header = request.headers.get('authorization') ?? '';
  if (header !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}
