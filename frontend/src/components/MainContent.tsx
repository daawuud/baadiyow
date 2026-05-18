import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

interface Member {
  id: number;
  name: string;
  relationship: string;
  bio: string;
}

interface Event {
  id: number;
  title: string;
  date: string;
  location: string;
}

interface Announcement {
  id: number;
  title: string;
  content: string;
}

interface Contribution {
  id: number;
  type: string;
  description: string;
  amount?: string | number | null;
}

interface HomepageContent {
  hero_title?: string;
  hero_description?: string;
}

interface HomepageCard {
  id: number;
  title: string;
  content: string;
  link_url?: string;
}

const MainContent: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [homepage, setHomepage] = useState<HomepageContent>({});
  const [homepageCards, setHomepageCards] = useState<HomepageCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomepageData = async () => {
      try {
        const [homepageRes, cardsRes, membersRes, eventsRes, announcementsRes, contributionsRes] = await Promise.all([
          axios.get('/api/homepage'),
          axios.get('/api/homepage-cards'),
          axios.get('/api/members'),
          axios.get('/api/events'),
          axios.get('/api/announcements'),
          axios.get('/api/contributions')
        ]);

        setHomepage(homepageRes.data);
        setHomepageCards(cardsRes.data);
        setMembers(membersRes.data.slice(0, 3));
        setEvents(eventsRes.data.slice(0, 3));
        setAnnouncements(announcementsRes.data.slice(0, 3));
        setContributions(contributionsRes.data);
      } catch (error) {
        console.error('Error fetching homepage sections:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHomepageData();
  }, []);

  const totalContributions = contributions.reduce((total, contribution) => {
    const amount = Number(contribution.amount || 0);
    return Number.isNaN(amount) ? total : total + amount;
  }, 0);

  const generatedCards = [
    {
      title: 'About the Family',
      content: homepage.hero_description || 'Update the homepage description in the admin dashboard.',
      link_url: '/about-family'
    },
    {
      title: 'Family Members',
      content: loading ? 'Loading...' : members.length > 0 ? members.map(member => `${member.name} (${member.relationship})`).join(', ') : 'Add family members in the admin dashboard.',
      link_url: '/members'
    },
    {
      title: 'Recent Announcements',
      content: loading ? 'Loading...' : announcements.length > 0 ? announcements.map(item => item.title).join(', ') : 'No published announcements yet.',
      link_url: '/news'
    },
    {
      title: 'Upcoming Events',
      content: loading ? 'Loading...' : events.length > 0 ? events.map(event => `${event.title} (${new Date(event.date).toLocaleDateString()})`).join(', ') : 'No upcoming events yet.',
      link_url: '/events'
    },
    {
      title: 'Latest News',
      content: loading ? 'Loading...' : announcements[0]?.content || 'Publish an announcement to show the latest family news.',
      link_url: '/news'
    },
    {
      title: 'Contribution Summary',
      content: loading ? 'Loading...' : contributions.length > 0 ? `${contributions.length} contributions recorded${totalContributions > 0 ? `, totaling $${totalContributions.toLocaleString()}` : ''}.` : 'No contributions recorded yet.',
      link_url: '/contributions'
    }
  ];

  const cards = homepageCards.length > 0 ? homepageCards : generatedCards;
  const cardAccents = [
    { label: 'Overview', color: 'bg-emerald-700', tint: 'bg-emerald-50', text: 'text-emerald-900' },
    { label: 'People', color: 'bg-amber-500', tint: 'bg-amber-50', text: 'text-amber-900' },
    { label: 'Updates', color: 'bg-sky-700', tint: 'bg-sky-50', text: 'text-sky-900' },
    { label: 'Calendar', color: 'bg-rose-700', tint: 'bg-rose-50', text: 'text-rose-900' },
    { label: 'News', color: 'bg-indigo-700', tint: 'bg-indigo-50', text: 'text-indigo-900' },
    { label: 'Support', color: 'bg-teal-700', tint: 'bg-teal-50', text: 'text-teal-900' }
  ];

  const renderCard = (card: HomepageCard | typeof generatedCards[number], index: number) => {
    const accent = cardAccents[index % cardAccents.length];
    const cardKey = 'id' in card ? card.id : `${card.title}-${index}`;
    const cardBody = (
      <article className="group flex min-h-[240px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl">
        <div className={`h-1.5 ${accent.color}`}></div>
        <div className="flex flex-1 flex-col p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${accent.tint} ${accent.text}`}>
              {accent.label}
            </span>
            <span className="text-sm font-bold text-slate-300">{String(index + 1).padStart(2, '0')}</span>
          </div>
          <h3 className="mb-3 text-xl font-bold text-slate-950">{card.title}</h3>
          <p className="line-clamp-7 flex-1 leading-relaxed text-slate-700">{card.content}</p>
          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {card.link_url ? 'Read more' : 'Family Network'}
            </span>
            <span className="text-lg text-emerald-700 transition-transform group-hover:translate-x-1">→</span>
          </div>
        </div>
      </article>
    );

    if (!card.link_url) {
      return <div key={cardKey}>{cardBody}</div>;
    }

    if (card.link_url.startsWith('http')) {
      return (
        <a key={cardKey} href={card.link_url} target="_blank" rel="noreferrer" className="block focus:outline-none focus:ring-2 focus:ring-emerald-600">
          {cardBody}
        </a>
      );
    }

    return (
      <Link key={cardKey} to={card.link_url} className="block focus:outline-none focus:ring-2 focus:ring-emerald-600">
        {cardBody}
      </Link>
    );
  };

  return (
    <main className="flex-1">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Family hub</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-950">Stories, updates, and shared work</h2>
        </div>
        <p className="max-w-xl text-sm leading-relaxed text-slate-600">
          Curated sections managed from the admin dashboard for announcements, members, events, and family initiatives.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card, index) => renderCard(card, index))}
      </div>
    </main>
  );
};

export default MainContent;
