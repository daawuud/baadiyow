import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

interface HomepageContent {
  hero_title?: string;
  hero_description?: string;
}

const AboutFamily: React.FC = () => {
  const [homepage, setHomepage] = useState<HomepageContent>({});

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const homepageRes = await axios.get('/api/homepage');
        setHomepage(homepageRes.data);
      } catch (error) {
        console.error('Error fetching about page content:', error);
      }
    };

    fetchContent();
  }, []);

  const storySections = [
    {
      title: 'Our shared origin',
      content: 'This family network begins with the main ancestor and follows the branches that grew from that foundation across generations.'
    },
    {
      title: 'Preserving names and memory',
      content: 'The system keeps living members visible while also honoring loved ones who passed away through respectful in-memory records.'
    },
    {
      title: 'Family branches',
      content: 'Children, mothers, spouses, and descendants can be connected so every branch has its correct place in the wider family story.'
    },
    {
      title: 'Values we carry',
      content: 'The family network supports connection, respect for elders, care for younger generations, and shared responsibility.'
    },
    {
      title: 'Updates and gatherings',
      content: 'Announcements and events help members follow meetings, family programs, reunions, and important community moments.'
    },
    {
      title: 'Shared support',
      content: 'Contributions record money, volunteer work, service, event support, and other ways family members help one another.'
    }
  ];

  return (
    <main className="bg-[#f6f1e8]">
      <section className="bg-emerald-950 px-4 py-20 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold uppercase tracking-wide text-amber-200">About family</p>
          <h1 className="mt-3 max-w-4xl text-5xl font-bold">{homepage.hero_title || 'About the Family'}</h1>
          <p className="mt-5 max-w-3xl text-xl leading-relaxed text-emerald-50">
            {homepage.hero_description || 'A shared place for family history, updates, events, and connection.'}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/family-tree" className="rounded-full bg-amber-300 px-6 py-3 font-bold text-slate-950 hover:bg-amber-200">
              Explore Family Tree
            </Link>
            <Link to="/contact" className="rounded-full border border-white/30 px-6 py-3 font-bold text-white hover:bg-white/10">
              Contact Committee
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Family story</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-950">A place for history, identity, and connection</h2>
          <p className="mt-4 leading-relaxed text-slate-700">
            This page explains what the family network represents. The homepage cards are now used as navigation highlights, while this page focuses on the meaning and structure of the family.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {storySections.map((section, index) => (
            <article key={section.title} className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-950 text-sm font-bold text-amber-200">
                {String(index + 1).padStart(2, '0')}
              </div>
              <h2 className="text-xl font-bold text-emerald-950">{section.title}</h2>
              <p className="mt-3 leading-relaxed text-slate-700">{section.content}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default AboutFamily;
