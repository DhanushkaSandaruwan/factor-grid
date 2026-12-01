import { SettingsClient } from '@/components/features/ai/settings/settings-client';

export const metadata = {
  title: 'AI Settings',
};

/** AI Settings page — manage API keys, model config, system prompt, and tools. */
export default function SettingsPage() {
  return (
    <div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden p-4 sm:p-6">
      <SettingsClient />
    </div>
  );
}
