import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { guardProject } from '@/lib/api-guards';
import { createTemplate, listTemplates } from '@/lib/services/issue-template-service';

/** GET /api/projects/[id]/issue-templates — templates for the project (any member). */
export async function GET(_request, { params }) {
  const { userId } = await auth();
  const { id } = await params;
  const { response } = await guardProject(userId, id);
  if (response) return response;
  return NextResponse.json({ templates: await listTemplates(id) });
}

/** POST /api/projects/[id]/issue-templates — save a template (editors and owner). */
export async function POST(request, { params }) {
  const { userId } = await auth();
  const { id } = await params;
  const { response } = await guardProject(userId, id, { write: true });
  if (response) return response;

  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  const result = await createTemplate(id, userId, payload);
  if (!result.ok) return NextResponse.json({ errors: result.errors }, { status: 400 });
  return NextResponse.json({ template: result.template }, { status: 201 });
}
