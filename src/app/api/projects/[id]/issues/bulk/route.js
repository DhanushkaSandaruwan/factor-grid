import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { guardProject } from '@/lib/api-guards';
import { bulkUpdateIssueWorkflow } from '@/lib/services/issue-workflow-service';
import { getIssuesByProject } from '@/lib/services/issue-service';

/**
 * POST /api/projects/[id]/issues/bulk
 * Body: { issueIds: string[], action: 'status'|'assignee'|'dueDate', value }
 * Applies one change to many issues. Closing is not allowed in bulk.
 * Returns the refreshed versions of the issues that changed.
 */
export async function POST(request, { params }) {
  const { userId } = await auth();
  const { id } = await params;
  const { response } = await guardProject(userId, id, { write: true });
  if (response) return response;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const result = await bulkUpdateIssueWorkflow(id, userId, body);
    if (!result.ok) return NextResponse.json({ errors: result.errors }, { status: 400 });

    const updated = new Set(result.updated);
    const issues = updated.size
      ? (await getIssuesByProject(id)).filter((issue) => updated.has(issue._id))
      : [];
    return NextResponse.json({ issues, failed: result.failed, updatedCount: result.updated.length });
  } catch (error) {
    console.error('[api/issues/bulk] failed:', error);
    return NextResponse.json({ error: 'Bulk update failed.' }, { status: 500 });
  }
}
