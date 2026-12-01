import { LoadingScreen } from '@/components/features/feedback/loading-screen';
import { getOrganizationInfo } from '@/lib/services/organization-service';
import { organizationLogoSrc } from '@/lib/organization';

export default async function AppLoading() {
  const organization = await getOrganizationInfo();
  return (
    <LoadingScreen
      className="h-full"
      label="Loading your workspace"
      logoSrc={organizationLogoSrc(organization)}
    />
  );
}
