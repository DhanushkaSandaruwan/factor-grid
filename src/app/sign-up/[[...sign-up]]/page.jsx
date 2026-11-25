import { SignUp } from '@clerk/nextjs';
import { AUTH_APPEARANCE } from '@/components/features/auth/auth-appearance';

export const metadata = {
  title: 'Sign up',
};

/** Only same-site paths are allowed as a return destination (for example an invitation link). */
function safeReturnPath(value) {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/';
}

/** Sign-up page — Clerk form on the calm brand canvas. */
export default async function SignUpPage({ searchParams }) {
  const { redirect_url: redirectUrl } = await searchParams;
  return (
    <main className="app-canvas flex h-svh items-center justify-center overflow-hidden p-6">
      <SignUp forceRedirectUrl={safeReturnPath(redirectUrl)} appearance={AUTH_APPEARANCE} />
    </main>
  );
}
