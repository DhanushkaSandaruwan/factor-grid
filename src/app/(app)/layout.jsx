import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { getUserProfile, isProfileComplete } from '@/lib/services/user-profile-service';
import { TopBar } from '@/components/features/layout/top-bar';
import { AiAssistant } from '@/components/features/ai/ai-assistant';
import { AppFooter } from '@/components/features/layout/app-footer';
import { KeyboardShortcuts } from '@/components/features/layout/keyboard-shortcuts';
import { getOrganizationInfo } from '@/lib/services/organization-service';
import { organizationLogoSrc } from '@/lib/organization';

/**
 * Shell for authenticated app pages: guards auth + onboarding state and
 * renders the global top bar. Auth and onboarding pages live outside this
 * route group and are excluded from the top bar.
 */
export default async function AppLayout({ children }) {
  const { userId } = await auth();
  if (!userId) {
    redirect('/sign-in');
  }

  const profile = await getUserProfile(userId);
  if (!isProfileComplete(profile)) {
    redirect('/onboarding');
  }

  const organization = await getOrganizationInfo();
  const logoSrc = organizationLogoSrc(organization);

  return (
    <div className="app-canvas flex h-svh flex-col overflow-hidden">
      <TopBar companyName={organization.name || profile.companyName} logoSrc={logoSrc} />
      <main className="flex min-h-0 flex-1 flex-col">{children}</main>
      <AppFooter />
      <AiAssistant />
      <KeyboardShortcuts />
    </div>
  );
}
