import { EmailPreferencesForm } from '@/components/features/notifications/email-preferences-form';

export const metadata = {
  title: 'Email settings',
};

/** Turn optional HFDIR emails on or off. */
export default function EmailPreferencesPage() {
  return (
    <div className="scrollbar-refined h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-2xl p-4 sm:p-6">
        <EmailPreferencesForm />
      </div>
    </div>
  );
}
