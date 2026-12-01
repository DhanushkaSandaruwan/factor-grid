import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { guardProject } from '@/lib/api-guards';
import { deleteSavedView } from '@/lib/services/saved-view-service';

/** DELETE — remove one of the signed-in person's saved views. */
export async function DELETE(_request, { params }) {
  const { userId } = await auth();
  const { id, viewId } = await params;
  const { response } = await guardProject(userId, id);
  if (response) return response;
  const deleted = await deleteSavedView(id, userId, viewId);
  if (!deleted) return NextResponse.json({ error: 'View not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
