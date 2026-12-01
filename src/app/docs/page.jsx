import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { buttonVariants } from '@/components/ui/button';
import { DocsClient } from '@/components/features/docs/docs-client';

export const metadata = {
  title: 'Documentation',
  description: 'How every feature of Factor Grid works, in plain English.',
};

/**
 * Public help centre. Anyone can read it, with or without an account. It has
 * its own header, because it sits outside the signed-in app shell.
 */
export default async function DocsPage() {
  const { userId } = await auth();

  return (
    <div className="flex h-svh flex-col overflow-hidden">
      <header className="border-border/70 bg-card flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2.5 sm:px-6">
        <Link href="/" className="focus-ring rounded-lg text-sm font-semibold tracking-tight">
          Factor Grid
          <span className="text-muted-foreground ml-2 font-normal">Documentation</span>
        </Link>
        {userId ? (
          <Link href="/dashboard" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Open the app
          </Link>
        ) : (
          <Link href="/sign-in" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Sign in
          </Link>
        )}
      </header>
      <main className="flex min-h-0 flex-1 flex-col">
        <DocsClient />
      </main>
    </div>
  );
}
