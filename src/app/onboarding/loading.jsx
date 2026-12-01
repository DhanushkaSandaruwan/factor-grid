import { LoadingScreen } from '@/components/features/feedback/loading-screen';
import { getOrganizationInfo } from '@/lib/services/organization-service';
import { organizationLogoSrc } from '@/lib/organization';

export default async function OnboardingLoading() {
  const organization = await getOrganizationInfo();
  return <LoadingScreen className="h-svh" label="Loading" logoSrc={organizationLogoSrc(organization)} />;
}
