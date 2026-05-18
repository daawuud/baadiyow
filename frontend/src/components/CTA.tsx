import React, { useEffect, useState } from 'react';

interface HomepageContent {
  hero_button1_text?: string;
  hero_button1_link?: string;
  hero_button2_text?: string;
  hero_button2_link?: string;
}

interface Settings {
  contact_email?: string;
  whatsapp_link?: string;
}

const CTA: React.FC = () => {
  const [homepage, setHomepage] = useState<HomepageContent>({});
  const [settings, setSettings] = useState<Settings>({});

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const [homepageRes, settingsRes] = await Promise.all([
          fetch('/api/homepage'),
          fetch('/api/settings')
        ]);

        if (homepageRes.ok) setHomepage(await homepageRes.json());
        if (settingsRes.ok) setSettings(await settingsRes.json());
      } catch (error) {
        console.error('Error fetching CTA content:', error);
      }
    };

    fetchContent();
  }, []);

  return (
    <section className="bg-emerald-900 py-20 text-white">
      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-wide text-amber-200">Stay connected</p>
        <h2 className="mt-3 text-4xl font-bold">Be part of the family network</h2>
        <p className="mx-auto mt-4 max-w-2xl text-emerald-50">
          Join the conversation, follow family updates, and help keep every generation connected.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
          {homepage.hero_button1_text && (
            <a href={homepage.hero_button1_link || '#members'} className="rounded-full bg-amber-300 px-7 py-3 font-bold text-slate-950 transition-colors hover:bg-amber-200">
              {homepage.hero_button1_text}
            </a>
          )}
          {homepage.hero_button2_text && (
            <a href={homepage.hero_button2_link || '#join'} className="rounded-full bg-white/10 px-7 py-3 font-bold text-white ring-1 ring-white/30 transition-colors hover:bg-white/20">
              {homepage.hero_button2_text}
            </a>
          )}
          {(settings.whatsapp_link || settings.contact_email) && (
            <a href="/contact" className="rounded-full border border-white/40 px-7 py-3 font-bold text-white transition-colors hover:bg-white hover:text-emerald-900">
              Contact Committee
            </a>
          )}
        </div>
      </div>
    </section>
  );
};

export default CTA;
