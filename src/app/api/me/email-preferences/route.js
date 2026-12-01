import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import {
  getEmailPreferences,
  updateEmailPreferences,
} from '@/lib/services/email-preferences-service';

/** GET /api/me/email-preferences — the signed-in person's optional email settings. */
export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ preferences: await getEmailPreferences(userId) });
}

/** PATCH /api/me/email-preferences — switch optional emails on or off. Body: { mention: false, ... } */
export async function PATCH(request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  const result = await updateEmailPreferences(userId, body);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.code === 'no_profile' ? 409 : 400 });
  }
  return NextResponse.json({ preferences: result.preferences });
}
