import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { guardProject } from '@/lib/api-guards';
import { deleteTemplate } from '@/lib/services/issue-template-service';

/** DELETE /api/projects/[id]/issue-templates/[templateId] — remove a template. */
export async function DELETE(_request, { params }) {
  const { userId } = await auth();
  const { id, templateId } = await params;
  const { response } = await guardProject(userId, id, { write: true });
  if (response) return response;
  const deleted = await deleteTemplate(id, templateId);
  if (!deleted) return NextResponse.json({ error: 'Template not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
