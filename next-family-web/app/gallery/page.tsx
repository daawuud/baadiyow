import { createClient } from '@/lib/supabase/server';
import PageShell from '@/components/PageShell';
import type { GalleryImage } from '@/lib/types';
import { hasSupabaseConfig } from '@/lib/env';
import SetupNotice from '@/components/SetupNotice';

export default async function GalleryPage() {
  if (!hasSupabaseConfig()) {
    return <SetupNotice />;
  }

  const supabase = await createClient();
  const { data } = await supabase.from('gallery_images').select('*').order('created_at', { ascending: false });
  const images = (data || []) as GalleryImage[];

  return (
    <PageShell eyebrow="Gallery" title="Family Gallery" description="Photos from family stories, events, and memories.">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {images.map((image) => (
          <article key={image.id} className="overflow-hidden rounded-xl bg-white shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.image_url} alt={image.title} className="h-64 w-full object-cover" />
            <div className="p-5">
              <h2 className="font-bold">{image.title}</h2>
              {image.caption && <p className="mt-2 text-sm text-slate-600">{image.caption}</p>}
            </div>
          </article>
        ))}
      </div>
    </PageShell>
  );
}
