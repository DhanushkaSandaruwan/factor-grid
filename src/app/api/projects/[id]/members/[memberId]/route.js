import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { recordAudit } from '@/lib/services/audit-service';
import { removeMember } from '@/lib/services/membership-service';

/**
 * DELETE /api/projects/[id]/members/[memberId]
 * Remove a team member (or cancel an invitation). Access ends at once; the
 * project's history is kept.
 */
export async function DELETE(_request, { params }) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id, memberId } = await params;
  try {
    const result = await removeMember(userId, id, memberId);
    if (!result.ok) {
      if (result.code === 'forbidden') {
        return NextResponse.json(
          { error: 'You do not have permission to remove this person.' },
          { status: 403 },
        );
      }
      return NextResponse.json({ error: 'Team member not found' }, { status: 404 });
    }

    await recordAudit({
      projectId: id,
      actor: userId,
      action: 'member.removed',
      summary: result.wasInvited
        ? `Cancelled the invitation for ${result.name || 'a team member'}`
        : `Removed ${result.name || 'a team member'} from the project`,
    });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error('[api/projects/members] failed to remove member:', error);
    return NextResponse.json({ error: 'Failed to remove member' }, { status: 500 });
  }
}
