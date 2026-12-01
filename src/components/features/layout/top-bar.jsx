'use client';

import Link from 'next/link';
import { BookOpen, FolderPlus, ListChecks, Settings } from 'lucide-react';
import { UserButton } from '@clerk/nextjs';
import { buttonVariants } from '@/components/ui/button';
import { NotificationsMenu } from '@/components/features/notifications/notifications-menu';
import { InstallAppButton } from '@/components/features/layout/install-app-button';
import { SearchBox } from '@/components/features/search/search-box';

/**
 * Global top bar for authenticated app pages (excludes auth and onboarding).
 * Left: brand · Centre: search · Right: primary action, utilities and account.
 */
export function TopBar({ companyName, logoSrc = '/logo-mark.svg' }) {
  return (
    <header className="surface-glass border-border/70 relative z-40 flex h-14 shrink-0 items-center gap-3 border-b px-4 sm:px-6">
      <Link
        href="/dashboard"
        className="focus-ring flex min-w-0 items-center gap-2.5 rounded-lg"
        aria-label="Go to dashboard"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logo, served from our own API */}
        <img src={logoSrc} alt="" className="shadow-soft size-7 shrink-0 rounded-lg object-contain" />
        <span className="text-foreground truncate text-sm font-semibold tracking-tight">{companyName}</span>
      </Link>

      <div className="mx-auto hidden w-80 md:block lg:w-96">
        <SearchBox />
      </div>

      <div className="ml-auto flex items-center gap-1 md:ml-0">
        <Link
          href="/projects/new"
          className={buttonVariants({ size: 'sm', className: 'shadow-soft mr-1.5' })}
        >
          <FolderPlus data-icon="inline-start" />
          <span className="hidden sm:inline">New Project</span>
          <span className="sm:hidden">New</span>
        </Link>
        <Link
          href="/my-work"
          aria-label="My work"
          title="My work"
          className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        >
          <ListChecks />
        </Link>
        <Link
          href="/docs"
          aria-label="Documentation"
          title="Documentation"
          className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        >
          <BookOpen />
        </Link>
        <Link
          href="/settings"
          aria-label="Settings"
          title="Settings"
          className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        >
          <Settings />
        </Link>
        <InstallAppButton />
        <NotificationsMenu />
        <span className="bg-border mx-1.5 hidden h-5 w-px sm:block" aria-hidden="true" />
        <UserButton />
      </div>
    </header>
  );
}
