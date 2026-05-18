import React, { useEffect, useState } from 'react';

interface HomepageContent {
  hero_title: string;
  hero_description: string;
  hero_image_url?: string;
  hero_button1_text?: string;
  hero_button1_link?: string;
  hero_button2_text?: string;
  hero_button2_link?: string;
}

const fallbackContent: HomepageContent = {
  hero_title: 'Welcome to the Family Network',
  hero_description: 'Connecting generations through shared stories, values, and celebrations.',
  hero_image_url: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1800&q=80',
  hero_button1_text: 'Explore Family Tree',
  hero_button1_link: '#tree',
  hero_button2_text: 'Join Family Network',
  hero_button2_link: '#join'
};

const Hero: React.FC = () => {
  const [content, setContent] = useState<HomepageContent>(fallbackContent);

  useEffect(() => {
    const fetchHomepage = async () => {
      try {
        const response = await fetch('/api/homepage');
        if (!response.ok) return;
        const data = await response.json();
        setContent({ ...fallbackContent, ...data });
      } catch (error) {
        console.error('Error fetching homepage content:', error);
      }
    };

    fetchHomepage();
  }, []);

  return (
    <section className="relative min-h-[520px] bg-cover bg-center" style={{ backgroundImage: `url(${content.hero_image_url || fallbackContent.hero_image_url})` }}>
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-900/55 to-emerald-950/70"></div>
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#f6f1e8] to-transparent"></div>
      <div className="relative mx-auto flex min-h-[520px] max-w-7xl items-center px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="max-w-4xl">
          <p className="mb-4 inline-flex rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold uppercase tracking-wide text-amber-100 backdrop-blur">
            Family stories, events, and connection
          </p>
          <h2 className="mb-5 text-5xl font-bold leading-tight md:text-7xl">{content.hero_title}</h2>
          <p className="mb-8 max-w-3xl text-xl leading-relaxed text-slate-100 md:text-2xl">{content.hero_description}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {content.hero_button1_text && (
              <a href={content.hero_button1_link || '#tree'} className="rounded-full bg-amber-400 px-7 py-3 font-bold text-slate-950 shadow-lg transition-colors hover:bg-amber-300">
                {content.hero_button1_text}
              </a>
            )}
            {content.hero_button2_text && (
              <a href={content.hero_button2_link || '#join'} className="rounded-full border border-white/40 bg-white/10 px-7 py-3 font-bold text-white shadow-lg backdrop-blur transition-colors hover:bg-white/20">
                {content.hero_button2_text}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
