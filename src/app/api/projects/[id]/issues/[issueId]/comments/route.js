import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { guardProject } from '@/lib/api-guards';
import { addComment, listComments } from '@/lib/services/comment-service';

/** Optional ?requirementId=… narrows the discussion to one requirement. */
function requirementIdFrom(request) {
  return new URL(request.url).searchParams.get('requirementId');
}

/** GET — discussion on an issue or one of its requirements (any member). */
export async function GET(request, { params }) {
  const { userId } = await auth();
  const { id, issueId } = await params;
  const { response } = await guardProject(userId, id);
  if (response) return response;
  return NextResponse.json({ comments: await listComments(id, issueId, requirementIdFrom(request)) });
}

/** POST — add a comment. Viewers may comment: discussion does not change the registry. */
export async function POST(request, { params }) {
  const { userId } = await auth();
  const { id, issueId } = await params;
  const { response } = await guardProject(userId, id);
  if (response) return response;
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  const result = await addComment(id, issueId, userId, body.body, requirementIdFrom(request));
  if (!result.ok) return NextResponse.json({ errors: result.errors }, { status: 400 });
  return NextResponse.json({ comment: result.comment }, { status: 201 });
}
