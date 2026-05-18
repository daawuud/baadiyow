import { createClient } from '@/lib/supabase/server';
import PageShell from '@/components/PageShell';
import type { FamilyNews } from '@/lib/types';
import { hasSupabaseConfig } from '@/lib/env';
import SetupNotice from '@/components/SetupNotice';

export default async function NewsPage() {
  if (!hasSupabaseConfig()) {
    return <SetupNotice />;
  }

  const supabase = await createClient();
  const { data } = await supabase.from('family_news').select('*').order('published_at', { ascending: false });
  const news = (data || []) as FamilyNews[];

  return (
    <PageShell eyebrow="News" title="Family News" description="Important announcements, family updates, and community messages.">
      <div className="space-y-5">
        {news.map((item) => (
          <article key={item.id} className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold">{item.title}</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-700">{item.body}</p>
          </article>
        ))}
      </div>
    </PageShell>
  );
}
