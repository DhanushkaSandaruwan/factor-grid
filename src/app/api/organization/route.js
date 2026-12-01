import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getOrganizationInfo, setOrganizationName } from '@/lib/services/organization-service';
import { isDeploymentAdmin } from '@/lib/services/admin-service';

/** GET /api/organization — the organization name and logo status, and whether the caller can change them. */
export async function GET() {
  const { userId } = await auth();
  const info = await getOrganizationInfo();
  return NextResponse.json({ ...info, canEdit: await isDeploymentAdmin(userId) });
}

/** PATCH /api/organization — change the name (deployment administrator only). Body: { name } */
export async function PATCH(request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  const result = await setOrganizationName(userId, body?.name);
  if (!result.ok) {
    if (result.code === 'forbidden') {
      return NextResponse.json({ error: 'Only the administrator can change the organization.' }, { status: 403 });
    }
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ name: result.name });
}
