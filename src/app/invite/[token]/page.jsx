import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { acceptInviteLink } from '@/lib/services/membership-service';

export const metadata = {
  title: 'Project invitation',
};

const MESSAGES = {
  not_found: {
    title: 'This invitation link is not valid',
    body: 'It may have been answered already or replaced. Ask the person who invited you for a new link.',
  },
  expired: {
    title: 'This invitation link has expired',
    body: 'Ask the person who invited you to send a new invitation.',
  },
  email_mismatch: {
    title: 'Sign in with the invited email address',
    body: 'This invitation was sent to a different email address. Sign out, then sign in with the address the invitation was sent to.',
  },
};

/**
 * Invitation link landing page. Signed-out visitors are sent to sign in and
 * come back here. Accepting activates the membership and opens the project.
 */
export default async function InvitePage({ params }) {
  const { token } = await params;
  const { userId } = await auth();
  if (!userId) {
    redirect(`/sign-in?redirect_url=${encodeURIComponent(`/invite/${token}`)}`);
  }

  // redirect() throws to navigate, so it stays outside any try block.
  const result = await acceptInviteLink(userId, token);
  if (result.ok) {
    redirect(`/projects/${result.projectId}`);
  }

  const message = MESSAGES[result.code] ?? MESSAGES.not_found;
  return (
    <main className="app-canvas flex h-svh items-center justify-center overflow-hidden p-6">
      <div className="bg-card shadow-enterprise-lg ring-foreground/[0.08] w-full max-w-md space-y-3 rounded-2xl p-6 text-center ring-1">
        <h1 className="text-lg font-semibold tracking-tight">{message.title}</h1>
        <p className="text-muted-foreground text-sm leading-relaxed">{message.body}</p>
        <Link
          href="/dashboard"
          className="text-primary text-sm font-medium underline-offset-4 hover:underline"
        >
          Go to dashboard
        </Link>
      </div>
    </main>
  );
}
