import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface Announcement {
  id: number;
  title: string;
  content: string;
  is_published: boolean;
  created_at: string;
}

const emptyAnnouncement = { title: '', content: '', is_published: true };

const formatAnnouncementTime = (date: string) =>
  new Date(date).toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });

const ManageAnnouncements: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [newAnnouncement, setNewAnnouncement] = useState(emptyAnnouncement);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('admin_token');

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const response = await axios.get('/api/announcements/admin/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnnouncements(response.data);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    }
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('/api/announcements', newAnnouncement, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Announcement created successfully!');
      setNewAnnouncement(emptyAnnouncement);
      fetchAnnouncements();
    } catch (error: any) {
      setMessage('Error creating announcement: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAnnouncement) return;

    setLoading(true);
    setMessage('');

    try {
      await axios.put(`/api/announcements/${editingAnnouncement.id}`, editingAnnouncement, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Announcement updated successfully!');
      setEditingAnnouncement(null);
      fetchAnnouncements();
    } catch (error: any) {
      setMessage('Error updating announcement: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAnnouncement = async (id: number) => {
    if (!confirm('Delete this announcement?')) return;

    try {
      await axios.delete(`/api/announcements/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Announcement deleted!');
      fetchAnnouncements();
    } catch (error: any) {
      setMessage('Error deleting announcement: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleTogglePublish = async (id: number, is_published: boolean) => {
    try {
      const announcement = announcements.find(a => a.id === id);
      if (announcement) {
        await axios.put(`/api/announcements/${id}`, 
          { ...announcement, is_published: !is_published },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessage(`Announcement marked as ${is_published ? 'draft' : 'published'}!`);
        fetchAnnouncements();
      }
    } catch (error: any) {
      setMessage('Error updating announcement: ' + (error.response?.data?.error || error.message));
    }
  };

  const activeAnnouncement = editingAnnouncement || newAnnouncement;
  const setActiveAnnouncement = (updates: Partial<typeof newAnnouncement>) => {
    if (editingAnnouncement) {
      setEditingAnnouncement({ ...editingAnnouncement, ...updates });
    } else {
      setNewAnnouncement({ ...newAnnouncement, ...updates });
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Manage Announcements</h2>

      {message && (
        <div className={`p-4 rounded ${message.includes('successfully') || message.includes('deleted') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <form onSubmit={editingAnnouncement ? handleUpdateAnnouncement : handleAddAnnouncement} className="bg-white p-6 rounded-lg shadow-md space-y-4">
        <h3 className="text-xl font-bold text-gray-800">{editingAnnouncement ? 'Edit Announcement' : 'New Announcement'}</h3>

        <input
          type="text"
          placeholder="Title"
          value={activeAnnouncement.title}
          onChange={(e) => setActiveAnnouncement({ title: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          required
        />

        <textarea
          placeholder="Content"
          value={activeAnnouncement.content}
          onChange={(e) => setActiveAnnouncement({ content: e.target.value })}
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          required
        />

        <label className="flex items-center gap-3 rounded-lg border border-gray-300 px-4 py-2 text-gray-700">
          <input
            type="checkbox"
            checked={activeAnnouncement.is_published}
            onChange={(e) => setActiveAnnouncement({ is_published: e.target.checked })}
            className="w-4 h-4"
          />
          {editingAnnouncement ? 'Published' : 'Publish immediately'}
        </label>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Saving...' : editingAnnouncement ? 'Save Announcement' : 'Create Announcement'}
          </button>
          {editingAnnouncement && (
            <button
              type="button"
              onClick={() => setEditingAnnouncement(null)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-800">Announcements</h3>
        {announcements.length === 0 ? (
          <p className="text-gray-600">No announcements yet.</p>
        ) : (
          announcements.map((announcement) => (
            <div key={announcement.id} className="bg-white p-4 rounded-lg shadow-md">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between mb-3">
                <div>
                  <div className="flex items-center gap-3">
                    <h4 className="font-bold text-gray-800">{announcement.title}</h4>
                    <span className={`text-xs px-2 py-1 rounded ${announcement.is_published ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {announcement.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mt-2">{announcement.content}</p>
                  <p className="text-gray-500 text-xs mt-2">
                    Added {formatAnnouncementTime(announcement.created_at)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setEditingAnnouncement(announcement)}
                  className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleTogglePublish(announcement.id, announcement.is_published)}
                  className={`px-3 py-1 rounded text-white text-sm ${
                    announcement.is_published ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-green-600 hover:bg-green-700'
                  }`}
                >
                  {announcement.is_published ? 'Move to Draft' : 'Publish'}
                </button>
                <button
                  onClick={() => handleDeleteAnnouncement(announcement.id)}
                  className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ManageAnnouncements;
