import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface AdminOverviewProps {
  setActiveSection: (section: string) => void;
}

const AdminOverview: React.FC<AdminOverviewProps> = ({ setActiveSection }) => {
  const [stats, setStats] = useState({ members: 0, events: 0, announcements: 0, contributions: 0 });
  const token = localStorage.getItem('admin_token');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [membersRes, eventsRes, announcementsRes, contributionsRes] = await Promise.all([
          axios.get('/api/members', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get('/api/events'),
          axios.get('/api/announcements/admin/all', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get('/api/contributions', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        setStats({
          members: membersRes.data.length,
          events: eventsRes.data.length,
          announcements: announcementsRes.data.length,
          contributions: contributionsRes.data.length
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, [token]);

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-gray-800">Dashboard Overview</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-600">
          <h3 className="text-gray-600 text-sm font-bold uppercase tracking-wide">Family Members</h3>
          <p className="text-4xl font-bold text-gray-800 mt-2">{stats.members}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-600">
          <h3 className="text-gray-600 text-sm font-bold uppercase tracking-wide">Events</h3>
          <p className="text-4xl font-bold text-gray-800 mt-2">{stats.events}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-600">
          <h3 className="text-gray-600 text-sm font-bold uppercase tracking-wide">Announcements</h3>
          <p className="text-4xl font-bold text-gray-800 mt-2">{stats.announcements}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-amber-600">
          <h3 className="text-gray-600 text-sm font-bold uppercase tracking-wide">Contributions</h3>
          <p className="text-4xl font-bold text-gray-800 mt-2">{stats.contributions}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <button
            type="button"
            onClick={() => setActiveSection('members')}
            className="bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition-colors"
          >
            + Add Member
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('events')}
            className="bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 transition-colors"
          >
            + Add Event
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('announcements')}
            className="bg-purple-600 text-white py-2 px-4 rounded hover:bg-purple-700 transition-colors"
          >
            + Announcement
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('slider')}
            className="bg-orange-600 text-white py-2 px-4 rounded hover:bg-orange-700 transition-colors"
          >
            + Add Slide
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('contributions')}
            className="bg-amber-600 text-white py-2 px-4 rounded hover:bg-amber-700 transition-colors"
          >
            + Contribution
          </button>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg">
        <h3 className="text-lg font-bold text-blue-900 mb-2">Welcome to Admin Panel</h3>
        <p className="text-blue-800">
          Use the sidebar menu to manage all aspects of your family website. Edit content, add events, manage members, and customize the site appearance.
        </p>
      </div>
    </div>
  );
};

export default AdminOverview;
