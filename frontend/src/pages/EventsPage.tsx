import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface EventItem {
  id: number;
  title: string;
  description?: string;
  date: string;
  time?: string;
  location?: string;
}

const EventsPage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get('/api/events');
        setEvents(response.data);
      } catch (error) {
        console.error('Error fetching events:', error);
      }
    };

    fetchEvents();
  }, []);

  return (
    <main className="bg-[#f6f1e8]">
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Calendar</p>
        <h1 className="mt-2 text-4xl font-bold text-slate-950">Family Events</h1>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {events.map((event) => (
            <article key={event.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex gap-4">
                <div className="flex h-16 w-16 flex-shrink-0 flex-col items-center justify-center rounded-2xl bg-emerald-900 text-white">
                  <span className="text-xs font-bold uppercase text-amber-200">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                  <span className="text-2xl font-bold">{new Date(event.date).getDate()}</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-emerald-900">{event.title}</h2>
                  {event.location && <p className="mt-1 font-semibold text-slate-500">{event.location}</p>}
                  {event.description && <p className="mt-3 leading-relaxed text-slate-700">{event.description}</p>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default EventsPage;
