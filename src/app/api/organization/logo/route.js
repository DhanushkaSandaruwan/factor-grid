import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import {
  getOrganizationLogo,
  removeOrganizationLogo,
  setOrganizationLogo,
} from '@/lib/services/organization-service';
import { MAX_LOGO_BYTES, MAX_LOGO_LABEL } from '@/lib/organization';

/** GET /api/organization/logo — the logo image (public, cached). */
export async function GET() {
  const logo = await getOrganizationLogo();
  if (!logo) return NextResponse.json({ error: 'No logo set' }, { status: 404 });
  return new Response(logo.data, {
    headers: {
      'Content-Type': logo.contentType,
      'Cache-Control': 'public, max-age=3600, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

/** PUT /api/organization/logo — upload a new logo (deployment administrator only). Body: the raw image. */
export async function PUT(request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > MAX_LOGO_BYTES) {
    return NextResponse.json({ error: `The logo must be ${MAX_LOGO_LABEL} or smaller.` }, { status: 400 });
  }
  const bytes = new Uint8Array(await request.arrayBuffer());
  const result = await setOrganizationLogo(userId, bytes);
  if (!result.ok) {
    if (result.code === 'forbidden') {
      return NextResponse.json({ error: 'Only the administrator can change the logo.' }, { status: 403 });
    }
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

/** DELETE /api/organization/logo — remove the logo and go back to the default (deployment administrator only). */
export async function DELETE() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const result = await removeOrganizationLogo(userId);
  if (!result.ok) {
    return NextResponse.json({ error: 'Only the administrator can change the logo.' }, { status: 403 });
  }
  return NextResponse.json({ ok: true });
}
