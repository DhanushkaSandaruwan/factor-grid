import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { guardProject } from '@/lib/api-guards';
import { createSavedView, listSavedViews } from '@/lib/services/saved-view-service';

/** GET — the signed-in person's saved registry views for this project. */
export async function GET(_request, { params }) {
  const { userId } = await auth();
  const { id } = await params;
  const { response } = await guardProject(userId, id);
  if (response) return response;
  return NextResponse.json({ views: await listSavedViews(id, userId) });
}

/** POST — save the current filters under a name. Body: { name, filters } */
export async function POST(request, { params }) {
  const { userId } = await auth();
  const { id } = await params;
  const { response } = await guardProject(userId, id);
  if (response) return response;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  const result = await createSavedView(id, userId, body);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.code === 'duplicate' ? 409 : 400 });
  }
  return NextResponse.json({ view: result.view }, { status: 201 });
}
