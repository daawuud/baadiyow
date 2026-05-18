import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface Event {
  id: number;
  title: string;
  date: string;
  location: string;
}

interface Settings {
  contact_email?: string;
  contact_phone?: string;
  whatsapp_link?: string;
}

interface Announcement {
  id: number;
  title: string;
  created_at: string;
}

interface QuickLink {
  id: number;
  title: string;
  url: string;
}

const Sidebar: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [settings, setSettings] = useState<Settings>({});
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [quickLinks, setQuickLinks] = useState<QuickLink[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSidebarData = async () => {
      try {
        const [eventsRes, settingsRes, announcementsRes, linksRes] = await Promise.all([
          axios.get('/api/events'),
          axios.get('/api/settings'),
          axios.get('/api/announcements'),
          axios.get('/api/sidebar-links')
        ]);

        setEvents(eventsRes.data.slice(0, 3));
        setSettings(settingsRes.data);
        setAnnouncements(announcementsRes.data.slice(0, 3));
        setQuickLinks(linksRes.data);
      } catch (error) {
        console.error('Error fetching sidebar data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSidebarData();
  }, []);

  return (
    <aside className="w-full lg:sticky lg:top-24 lg:w-80">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="bg-emerald-900 px-6 py-5 text-white">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-200">Portal</p>
          <h3 className="mt-1 text-xl font-bold">Family Directory</h3>
        </div>
        <div className="space-y-7 p-6">
        <div>
          <h4 className="mb-4 flex items-center justify-between text-sm font-bold uppercase tracking-wide text-slate-500">
            Quick Links
            <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs text-emerald-800">{quickLinks.length}</span>
          </h4>
          <ul className="space-y-2">
            {quickLinks.length > 0 ? (
              quickLinks.map(link => (
                <li key={link.id}>
                  <a href={link.url} className="group flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition-all hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-900">
                    <span>{link.title}</span>
                    <span className="text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-emerald-700">→</span>
                  </a>
                </li>
              ))
            ) : (
              <li className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">Add quick links in the admin dashboard.</li>
            )}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">Recent Announcements</h4>
          <ul className="space-y-2 text-sm text-slate-700">
            {announcements.length > 0 ? (
              announcements.map(announcement => (
                <li key={announcement.id} className="border-l-2 border-amber-400 pl-3 font-medium">
                  <span className="block">{announcement.title}</span>
                  <span className="mt-1 block text-xs font-normal text-slate-500">
                    {new Date(announcement.created_at).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit'
                    })}
                  </span>
                </li>
              ))
            ) : (
              <li>No published announcements yet.</li>
            )}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">Upcoming Events</h4>
          {loading ? (
            <p className="text-slate-700">Loading events...</p>
          ) : (
            <ul className="space-y-3 text-slate-700">
              {events.map(event => (
                <li key={event.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <strong className="block text-slate-950">{event.title}</strong>
                  <span className="mt-1 block text-sm text-slate-600">{new Date(event.date).toLocaleDateString()} · {event.location}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">Contact Information</h4>
          <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
            {settings.contact_email && <p>Email: {settings.contact_email}</p>}
            {settings.contact_phone && <p>Phone: {settings.contact_phone}</p>}
          </div>
          {settings.whatsapp_link && (
            <a href={settings.whatsapp_link} className="mt-4 block text-center w-full rounded-full bg-emerald-700 px-4 py-3 font-bold text-white transition-colors hover:bg-emerald-800">
              Join WhatsApp Group
            </a>
          )}
        </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
