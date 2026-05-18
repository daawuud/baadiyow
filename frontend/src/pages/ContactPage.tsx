import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

interface Settings {
  contact_email?: string;
  contact_phone?: string;
  whatsapp_link?: string;
  facebook_link?: string;
  instagram_link?: string;
  twitter_link?: string;
}

const ContactPage: React.FC = () => {
  const [settings, setSettings] = useState<Settings>({});
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    message: ''
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get('/api/settings');
        setSettings(response.data);
      } catch (error) {
        console.error('Error fetching contact settings:', error);
      }
    };

    fetchSettings();
  }, []);

  const mailtoLink = useMemo(() => {
    const email = settings.contact_email || '';
    const subject = encodeURIComponent(formData.subject || 'Family network message');
    const body = encodeURIComponent(`Name: ${formData.name}\n\n${formData.message}`);
    return `mailto:${email}?subject=${subject}&body=${body}`;
  }, [formData, settings.contact_email]);

  const contactCards = [
    {
      label: 'Email',
      value: settings.contact_email || 'Add email in Admin Footer Settings',
      link: settings.contact_email ? `mailto:${settings.contact_email}` : undefined
    },
    {
      label: 'Phone',
      value: settings.contact_phone || 'Add phone in Admin Footer Settings',
      link: settings.contact_phone ? `tel:${settings.contact_phone}` : undefined
    },
    {
      label: 'WhatsApp',
      value: settings.whatsapp_link ? 'Open family WhatsApp group' : 'Add WhatsApp link in Admin Footer Settings',
      link: settings.whatsapp_link
    }
  ];

  return (
    <main className="bg-[#f6f1e8]">
      <section className="relative overflow-hidden bg-emerald-950 px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(251,191,36,0.22),transparent_32%),linear-gradient(135deg,rgba(6,78,59,0.98),rgba(15,23,42,0.98))]" />
        <div className="relative mx-auto max-w-6xl">
          <p className="text-sm font-bold uppercase tracking-wide text-amber-200">Contact</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">Contact Committee</h1>
          <p className="mt-5 max-w-2xl text-lg text-emerald-50">
            Reach the family committee for questions, updates, event support, membership requests, and shared family information.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {contactCards.map((card) => (
            <div key={card.label} className="rounded-lg border border-emerald-100 bg-white p-6 shadow-sm">
              <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">{card.label}</p>
              {card.link ? (
                <a href={card.link} className="mt-3 block break-words text-lg font-bold text-slate-950 hover:text-emerald-700">
                  {card.value}
                </a>
              ) : (
                <p className="mt-3 text-slate-600">{card.value}</p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <form className="rounded-lg bg-white p-8 shadow-sm" action={mailtoLink} method="post" encType="text/plain">
            <h2 className="text-2xl font-bold text-slate-950">Send a message</h2>
            <p className="mt-2 text-slate-600">
              Write your message here and your email app will open with everything prepared.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-bold text-slate-700">Your name</span>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 focus:border-emerald-600 focus:outline-none"
                  placeholder="Your name"
                />
              </label>

              <label className="block">
                <span className="text-sm font-bold text-slate-700">Subject</span>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 focus:border-emerald-600 focus:outline-none"
                  placeholder="What is this about?"
                />
              </label>
            </div>

            <label className="mt-4 block">
              <span className="text-sm font-bold text-slate-700">Message</span>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows={6}
                className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 focus:border-emerald-600 focus:outline-none"
                placeholder="Write your message to the committee"
              />
            </label>

            <button
              type="submit"
              disabled={!settings.contact_email}
              className="mt-6 rounded-full bg-emerald-700 px-7 py-3 font-bold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Open Email Message
            </button>
          </form>

          <aside className="rounded-lg bg-slate-950 p-8 text-white shadow-sm">
            <h2 className="text-2xl font-bold text-amber-200">Family social links</h2>
            <p className="mt-3 text-slate-300">
              Follow updates and community posts from the family network.
            </p>

            <div className="mt-6 space-y-3">
              {settings.facebook_link && <a className="block rounded-lg bg-white/10 px-4 py-3 font-semibold hover:bg-white/15" href={settings.facebook_link}>Facebook</a>}
              {settings.instagram_link && <a className="block rounded-lg bg-white/10 px-4 py-3 font-semibold hover:bg-white/15" href={settings.instagram_link}>Instagram</a>}
              {settings.twitter_link && <a className="block rounded-lg bg-white/10 px-4 py-3 font-semibold hover:bg-white/15" href={settings.twitter_link}>Twitter</a>}
              {!settings.facebook_link && !settings.instagram_link && !settings.twitter_link && (
                <p className="rounded-lg bg-white/10 px-4 py-3 text-slate-300">Add social links in Admin Footer Settings.</p>
              )}
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
};

export default ContactPage;
