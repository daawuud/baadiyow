import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import MemberCard from '@/components/MemberCard';
import type { FamilyMember, FamilyNews, GalleryImage } from '@/lib/types';
import { hasSupabaseConfig } from '@/lib/env';
import SetupNotice from '@/components/SetupNotice';

export default async function HomePage() {
  if (!hasSupabaseConfig()) {
    return <SetupNotice />;
  }

  const supabase = await createClient();
  const [{ data: members }, { data: news }, { data: gallery }] = await Promise.all([
    supabase.from('family_members').select('*').order('created_at', { ascending: false }).limit(3),
    supabase.from('family_news').select('*').order('published_at', { ascending: false }).limit(3),
    supabase.from('gallery_images').select('*').order('created_at', { ascending: false }).limit(3)
  ]);

  return (
    <main className="bg-family-cream">
      <section className="bg-family-green px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold uppercase tracking-wide text-family-gold">Family network</p>
          <h1 className="mt-4 max-w-4xl text-5xl font-bold leading-tight sm:text-7xl">Preserve family history and connect generations</h1>
          <p className="mt-6 max-w-3xl text-xl leading-relaxed text-emerald-50">
            A secure website for family members, profiles, news, events, gallery images, and the family tree.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/family-tree" className="rounded-full bg-family-gold px-6 py-3 font-bold text-slate-950 hover:bg-yellow-300">Explore family tree</Link>
            <Link href="/auth/signup" className="rounded-full border border-white/30 px-6 py-3 font-bold text-white hover:bg-white/10">Request access</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Members</p>
            <h2 className="mt-2 text-3xl font-bold">Recently added</h2>
          </div>
          <Link href="/family-members" className="font-bold text-emerald-800">View all</Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {(members as FamilyMember[] | null)?.map((member) => <MemberCard key={member.id} member={member} />)}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold">Latest news</h2>
          <div className="mt-5 space-y-4">
            {(news as FamilyNews[] | null)?.map((item) => (
              <Link key={item.id} href="/news" className="block rounded-lg border border-slate-100 p-4 hover:border-emerald-200">
                <h3 className="font-bold">{item.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-slate-600">{item.body}</p>
              </Link>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold">Gallery</h2>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {(gallery as GalleryImage[] | null)?.map((image) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={image.id} src={image.image_url} alt={image.title} className="h-28 w-full rounded-lg object-cover" />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
