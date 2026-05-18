import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Announcement {
  id: number;
  title: string;
  content: string;
  created_at: string;
}

const formatAnnouncementTime = (date: string) =>
  new Date(date).toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });

const NewsPage: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const response = await axios.get('/api/announcements');
        setAnnouncements(response.data);
      } catch (error) {
        console.error('Error fetching news:', error);
      }
    };

    fetchAnnouncements();
  }, []);

  return (
    <main className="bg-[#f6f1e8]">
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">News</p>
        <h1 className="mt-2 text-4xl font-bold text-slate-950">Family News</h1>
        <div className="mt-10 space-y-5">
          {announcements.length > 0 ? announcements.map((item) => (
            <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-slate-500">Added {formatAnnouncementTime(item.created_at)}</p>
              <h2 className="mt-2 text-2xl font-bold text-emerald-900">{item.title}</h2>
              <p className="mt-4 leading-relaxed text-slate-700">{item.content}</p>
            </article>
          )) : (
            <div className="rounded-2xl bg-white p-8 text-slate-700 shadow-sm">No published news yet.</div>
          )}
        </div>
      </section>
    </main>
  );
};

export default NewsPage;
