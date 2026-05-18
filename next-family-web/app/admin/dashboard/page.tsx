import { requireAdmin } from '@/lib/auth';
import PageShell from '@/components/PageShell';
import AdminPanel from '@/components/AdminPanel';

export default async function AdminDashboardPage() {
  await requireAdmin();

  return (
    <PageShell eyebrow="Admin" title="Admin Dashboard" description="Manage members, news, and gallery content from one secure place.">
      <AdminPanel />
    </PageShell>
  );
}
