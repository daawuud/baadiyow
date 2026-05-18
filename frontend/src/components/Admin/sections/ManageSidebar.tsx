import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface QuickLink {
  id: number;
  title: string;
  url: string;
  display_order?: number;
}

const ManageSidebar: React.FC = () => {
  const [quickLinks, setQuickLinks] = useState<QuickLink[]>([]);
  const [newLink, setNewLink] = useState({ title: '', url: '' });
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('admin_token');

  useEffect(() => {
    fetchQuickLinks();
  }, []);

  const fetchQuickLinks = async () => {
    try {
      const response = await axios.get('/api/sidebar-links/admin/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setQuickLinks(response.data);
    } catch (error) {
      console.error('Error fetching quick links:', error);
      setMessage('Could not load sidebar links');
    }
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLink.title || !newLink.url) {
      setMessage('Please fill in all fields');
      return;
    }

    try {
      await axios.post('/api/sidebar-links', {
        ...newLink,
        link_type: 'quick_link',
        display_order: quickLinks.length
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewLink({ title: '', url: '' });
      setMessage('Link added successfully!');
      fetchQuickLinks();
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      setMessage('Error adding link: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleDeleteLink = async (id: number) => {
    try {
      await axios.delete(`/api/sidebar-links/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Link deleted!');
      fetchQuickLinks();
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      setMessage('Error deleting link: ' + (error.response?.data?.error || error.message));
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Manage Sidebar</h2>

      {message && (
        <div className={`p-4 rounded ${message.includes('successfully') || message.includes('deleted') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={handleAddLink} className="bg-white p-6 rounded-lg shadow-md space-y-4">
          <h3 className="text-xl font-bold text-gray-800">Add Quick Link</h3>

          <input
            type="text"
            placeholder="Link Title"
            value={newLink.title}
            onChange={(e) => setNewLink({ ...newLink, title: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            required
          />

          <input
            type="text"
            placeholder="URL or Anchor"
            value={newLink.url}
            onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            required
          />

          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Link
          </button>
        </form>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Links</h3>
          <div className="space-y-2">
            {quickLinks.map((link) => (
              <div key={link.id} className="flex justify-between items-center p-2 bg-gray-100 rounded">
                <div>
                  <p className="font-semibold text-gray-800">{link.title}</p>
                  <p className="text-gray-600 text-sm">{link.url}</p>
                </div>
                <button
                  onClick={() => handleDeleteLink(link.id)}
                  className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg">
        <h3 className="text-lg font-bold text-blue-900 mb-2">Sidebar Information</h3>
        <p className="text-blue-800">
          Manage quick links, announcements, and contact information that appear in the website sidebar.
        </p>
      </div>
    </div>
  );
};

export default ManageSidebar;
