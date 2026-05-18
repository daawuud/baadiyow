import React, { useEffect, useState } from 'react';

interface HomepageContent {
  hero_title?: string;
  hero_description?: string;
  hero_button2_text?: string;
  hero_button2_link?: string;
}

const getSiteName = (title?: string) => {
  if (!title) return 'Family Network';
  return title.replace(/^Welcome to (the )?/i, '').trim() || 'Family Network';
};

const Header: React.FC = () => {
  const [content, setContent] = useState<HomepageContent>({});

  useEffect(() => {
    const fetchHomepage = async () => {
      try {
        const response = await fetch('/api/homepage');
        if (!response.ok) return;
        setContent(await response.json());
      } catch (error) {
        console.error('Error fetching header content:', error);
      }
    };

    fetchHomepage();
  }, []);

  return (
    <header className="bg-[#fffaf0] shadow-sm">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-emerald-700 text-lg font-bold text-white shadow-sm">
              BN
            </div>
            <h1 className="truncate text-2xl font-bold text-emerald-900">{getSiteName(content.hero_title)}</h1>
            {content.hero_description && (
              <p className="hidden max-w-md truncate text-sm italic text-slate-600 lg:block">{content.hero_description}</p>
            )}
          </div>
          {content.hero_button2_text && (
            <a href="/join-family" className="rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800">
              {content.hero_button2_text}
            </a>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
