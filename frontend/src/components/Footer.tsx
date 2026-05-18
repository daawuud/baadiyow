import React, { useEffect, useState } from 'react';

interface FooterSettings {
  contact_email?: string;
  contact_phone?: string;
  whatsapp_link?: string;
  facebook_link?: string;
  instagram_link?: string;
  twitter_link?: string;
  copyright_text?: string;
}

const Footer: React.FC = () => {
  const [settings, setSettings] = useState<FooterSettings>({});

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch('/api/settings');
        if (!response.ok) return;
        setSettings(await response.json());
      } catch (error) {
        console.error('Error fetching footer settings:', error);
      }
    };

    fetchSettings();
  }, []);

  return (
    <footer className="bg-slate-950 py-14 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <h4 className="text-xl font-bold mb-4 text-amber-200">Family Network</h4>
            <p className="text-slate-300">Connecting generations through shared stories.</p>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><a href="/about-family" className="text-slate-300 hover:text-amber-200">About</a></li>
              <li><a href="/family-tree" className="text-slate-300 hover:text-amber-200">Family Tree</a></li>
              <li><a href="/contact" className="text-slate-300 hover:text-amber-200">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-4">Contact</h4>
            {settings.contact_email && <p className="text-slate-300">Email: {settings.contact_email}</p>}
            {settings.contact_phone && <p className="text-slate-300">Phone: {settings.contact_phone}</p>}
            {settings.whatsapp_link && (
              <a href={settings.whatsapp_link} className="text-slate-300 hover:text-amber-200">WhatsApp</a>
            )}
          </div>
          <div>
            <h4 className="text-lg font-bold mb-4">Follow Us</h4>
            <div className="flex space-x-4">
              {settings.facebook_link && <a href={settings.facebook_link} className="text-slate-300 hover:text-amber-200">Facebook</a>}
              {settings.instagram_link && <a href={settings.instagram_link} className="text-slate-300 hover:text-amber-200">Instagram</a>}
              {settings.twitter_link && <a href={settings.twitter_link} className="text-slate-300 hover:text-amber-200">Twitter</a>}
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 mt-10 pt-8 text-center">
          <p className="text-slate-400">{settings.copyright_text || '© 2024 Family Network. All rights reserved.'}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
