import { DocsClient } from '@/components/features/docs/docs-client';

export const metadata = {
  title: 'Documentation',
};

/** Help centre: how every feature of HFDIR works, searchable and grouped by topic. */
export default function DocsPage() {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <DocsClient />
    </div>
  );
}
