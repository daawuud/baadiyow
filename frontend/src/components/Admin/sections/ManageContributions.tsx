import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Member {
  id: number;
  name: string;
}

interface Contribution {
  id: number;
  member_id?: number | string | null;
  member_name?: string;
  type: string;
  description?: string;
  amount?: string | number | null;
  date: string;
}

const emptyContribution = {
  member_id: '',
  type: 'donation',
  description: '',
  amount: '',
  date: ''
};

const ManageContributions: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [newContribution, setNewContribution] = useState(emptyContribution);
  const [editingContribution, setEditingContribution] = useState<Contribution | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('admin_token');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [membersRes, contributionsRes] = await Promise.all([
        axios.get('/api/members', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/contributions', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setMembers(membersRes.data);
      setContributions(contributionsRes.data);
    } catch (error) {
      console.error('Error fetching contributions data:', error);
    }
  };

  const normalizePayload = (data: typeof emptyContribution | Contribution) => ({
    member_id: data.member_id || null,
    type: data.type,
    description: data.description || '',
    amount: data.amount || null,
    date: data.date
  });

  const handleAddContribution = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await axios.post('/api/contributions', normalizePayload(newContribution));
      setMessage('Contribution added successfully!');
      setNewContribution(emptyContribution);
      fetchData();
    } catch (error: any) {
      setMessage('Error adding contribution: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateContribution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContribution) return;

    setLoading(true);
    setMessage('');

    try {
      await axios.put(`/api/contributions/${editingContribution.id}`, normalizePayload(editingContribution));
      setMessage('Contribution updated successfully!');
      setEditingContribution(null);
      fetchData();
    } catch (error: any) {
      setMessage('Error updating contribution: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContribution = async (id: number) => {
    if (!confirm('Delete this contribution?')) return;

    try {
      await axios.delete(`/api/contributions/${id}`);
      setMessage('Contribution deleted!');
      fetchData();
    } catch (error: any) {
      setMessage('Error deleting contribution: ' + (error.response?.data?.error || error.message));
    }
  };

  const activeContribution = editingContribution || newContribution;
  const setActiveContribution = (updates: Partial<typeof emptyContribution>) => {
    if (editingContribution) {
      setEditingContribution({ ...editingContribution, ...updates });
    } else {
      setNewContribution({ ...newContribution, ...updates });
    }
  };

  const startEditing = (contribution: Contribution) => {
    setEditingContribution({
      ...contribution,
      date: contribution.date ? contribution.date.slice(0, 10) : '',
      amount: contribution.amount || '',
      member_id: contribution.member_id || ''
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Manage Contributions</h2>

      {message && (
        <div className={`p-4 rounded ${message.includes('successfully') || message.includes('deleted') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <form onSubmit={editingContribution ? handleUpdateContribution : handleAddContribution} className="bg-white p-6 rounded-lg shadow-md space-y-4">
        <h3 className="text-xl font-bold text-gray-800">{editingContribution ? 'Edit Contribution' : 'Add Contribution'}</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <select
            value={activeContribution.member_id || ''}
            onChange={(e) => setActiveContribution({ member_id: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">No member selected</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </select>

          <select
            value={activeContribution.type}
            onChange={(e) => setActiveContribution({ type: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            required
          >
            <option value="donation">Donation</option>
            <option value="volunteer">Volunteer</option>
            <option value="event">Event Support</option>
            <option value="service">Service</option>
            <option value="other">Other</option>
          </select>
        </div>

        <textarea
          placeholder="Description"
          value={activeContribution.description || ''}
          onChange={(e) => setActiveContribution({ description: e.target.value })}
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Amount, if applicable"
            value={activeContribution.amount || ''}
            onChange={(e) => setActiveContribution({ amount: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />

          <input
            type="date"
            value={activeContribution.date}
            onChange={(e) => setActiveContribution({ date: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            required
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Saving...' : editingContribution ? 'Save Contribution' : 'Add Contribution'}
          </button>
          {editingContribution && (
            <button
              type="button"
              onClick={() => setEditingContribution(null)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-800">Contributions</h3>
        {contributions.length === 0 ? (
          <p className="text-gray-600">No contributions yet.</p>
        ) : (
          contributions.map((contribution) => (
            <div key={contribution.id} className="bg-white p-4 rounded-lg shadow-md">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <h4 className="font-bold text-gray-800 capitalize">{contribution.type}</h4>
                  <p className="text-gray-600 text-sm">{contribution.description || 'No description'}</p>
                  <p className="text-gray-500 text-sm mt-2">
                    {contribution.member_name || 'No member'} · {new Date(contribution.date).toLocaleDateString()}
                    {contribution.amount ? ` · $${Number(contribution.amount).toLocaleString()}` : ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startEditing(contribution)}
                    className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteContribution(contribution.id)}
                    className="bg-red-600 text-white px-4 py-1 rounded hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ManageContributions;
