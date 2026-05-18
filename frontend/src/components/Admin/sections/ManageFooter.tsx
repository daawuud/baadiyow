import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface FooterSettings {
  contact_email: string;
  contact_phone: string;
  whatsapp_link: string;
  facebook_link: string;
  instagram_link: string;
  twitter_link: string;
  copyright_text: string;
}

const ManageFooter: React.FC = () => {
  const [settings, setSettings] = useState<FooterSettings>({
    contact_email: '',
    contact_phone: '',
    whatsapp_link: '',
    facebook_link: '',
    instagram_link: '',
    twitter_link: '',
    copyright_text: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('admin_token');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get('/api/settings');
      setSettings(response.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await axios.put('/api/settings', settings, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Footer settings updated successfully!');
    } catch (error: any) {
      setMessage('Error updating settings: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Manage Footer</h2>

      {message && (
        <div className={`p-4 rounded ${message.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-4">
        <h3 className="text-xl font-bold text-gray-800">Footer Settings</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 font-bold mb-2">Contact Email</label>
            <input
              type="email"
              name="contact_email"
              value={settings.contact_email}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-bold mb-2">Contact Phone</label>
            <input
              type="tel"
              name="contact_phone"
              value={settings.contact_phone}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 font-bold mb-2">WhatsApp Link</label>
            <input
              type="url"
              name="whatsapp_link"
              value={settings.whatsapp_link}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              placeholder="https://wa.me/..."
            />
          </div>

          <div>
            <label className="block text-gray-700 font-bold mb-2">Facebook Link</label>
            <input
              type="url"
              name="facebook_link"
              value={settings.facebook_link}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              placeholder="https://facebook.com/..."
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 font-bold mb-2">Instagram Link</label>
            <input
              type="url"
              name="instagram_link"
              value={settings.instagram_link}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              placeholder="https://instagram.com/..."
            />
          </div>

          <div>
            <label className="block text-gray-700 font-bold mb-2">Twitter Link</label>
            <input
              type="url"
              name="twitter_link"
              value={settings.twitter_link}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              placeholder="https://twitter.com/..."
            />
          </div>
        </div>

        <div>
          <label className="block text-gray-700 font-bold mb-2">Copyright Text</label>
          <textarea
            name="copyright_text"
            value={settings.copyright_text}
            onChange={handleChange}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            placeholder="© 2024 Family Network. All rights reserved."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Footer Settings'}
        </button>
      </form>
    </div>
  );
};

export default ManageFooter;
