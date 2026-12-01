import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { guardProject } from '@/lib/api-guards';
import { listAuditEvents } from '@/lib/services/audit-service';

/** GET /api/projects/[id]/issues/[issueId]/history — change history of one issue (any member). */
export async function GET(_request, { params }) {
  const { userId } = await auth();
  const { id, issueId } = await params;
  const { response } = await guardProject(userId, id);
  if (response) return response;
  const events = await listAuditEvents(id, { issueId, limit: 200 });
  return NextResponse.json({ events });
}
