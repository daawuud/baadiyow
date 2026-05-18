import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Member {
  id: number;
  name: string;
}

interface FamilyRelationship {
  id: number;
  person1_id: number | string;
  person2_id: number | string;
  relationship_type: string;
  person1_name?: string;
  person2_name?: string;
}

const emptyRelationship = {
  person1_id: '',
  person2_id: '',
  relationship_type: 'parent'
};

const relationshipLabels: Record<string, string> = {
  parent: 'Parent of',
  child: 'Child of',
  spouse: 'Spouse of',
  sibling: 'Sibling of'
};

const ManageFamilyTree: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [relationships, setRelationships] = useState<FamilyRelationship[]>([]);
  const [newRelationship, setNewRelationship] = useState(emptyRelationship);
  const [editingRelationship, setEditingRelationship] = useState<FamilyRelationship | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const adminHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem('admin_token') || ''}`
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [membersRes, relationshipsRes] = await Promise.all([
        axios.get('/api/members', { headers: adminHeaders() }),
        axios.get('/api/family-relationships', { headers: adminHeaders() })
      ]);
      setMembers(membersRes.data);
      setRelationships(relationshipsRes.data);
    } catch (error) {
      console.error('Error fetching family tree data:', error);
    }
  };

  const activeRelationship = editingRelationship || newRelationship;

  const setActiveRelationship = (updates: Partial<typeof emptyRelationship>) => {
    if (editingRelationship) {
      setEditingRelationship({ ...editingRelationship, ...updates });
    } else {
      setNewRelationship({ ...newRelationship, ...updates });
    }
  };

  const normalizePayload = (data: typeof emptyRelationship | FamilyRelationship) => ({
    person1_id: data.person1_id,
    person2_id: data.person2_id,
    relationship_type: data.relationship_type
  });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (editingRelationship) {
        await axios.put(`/api/family-relationships/${editingRelationship.id}`, normalizePayload(editingRelationship), {
          headers: adminHeaders()
        });
        setEditingRelationship(null);
        setMessage('Relationship updated successfully!');
      } else {
        await axios.post('/api/family-relationships', normalizePayload(newRelationship), {
          headers: adminHeaders()
        });
        setNewRelationship(emptyRelationship);
        setMessage('Relationship added successfully!');
      }
      fetchData();
    } catch (error: any) {
      setMessage('Error saving relationship: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this family relationship?')) return;

    try {
      await axios.delete(`/api/family-relationships/${id}`, {
        headers: adminHeaders()
      });
      setMessage('Relationship deleted!');
      fetchData();
    } catch (error: any) {
      setMessage('Error deleting relationship: ' + (error.response?.data?.error || error.message));
    }
  };

  const startEditing = (relationship: FamilyRelationship) => {
    setEditingRelationship({
      ...relationship,
      person1_id: relationship.person1_id || '',
      person2_id: relationship.person2_id || ''
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Manage Family Tree</h2>
        <p className="mt-2 text-gray-600">
          Create relationships between family members. The public Family Tree page will use these connections automatically.
        </p>
      </div>

      {message && (
        <div className={`p-4 rounded ${message.includes('successfully') || message.includes('deleted') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-lg bg-white p-6 shadow-md">
        <h3 className="text-xl font-bold text-gray-800">{editingRelationship ? 'Edit Relationship' : 'Add Relationship'}</h3>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <select
            value={activeRelationship.person1_id}
            onChange={(event) => setActiveRelationship({ person1_id: event.target.value })}
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
            required
          >
            <option value="">Select first person</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </select>

          <select
            value={activeRelationship.relationship_type}
            onChange={(event) => setActiveRelationship({ relationship_type: event.target.value })}
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
            required
          >
            <option value="parent">Parent of</option>
            <option value="child">Child of</option>
            <option value="spouse">Spouse of</option>
            <option value="sibling">Sibling of</option>
          </select>

          <select
            value={activeRelationship.person2_id}
            onChange={(event) => setActiveRelationship({ person2_id: event.target.value })}
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
            required
          >
            <option value="">Select second person</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </select>
        </div>

        <div className="mt-5 flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-lg bg-blue-600 py-2 font-bold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : editingRelationship ? 'Save Relationship' : 'Add Relationship'}
          </button>
          {editingRelationship && (
            <button
              type="button"
              onClick={() => setEditingRelationship(null)}
              className="rounded-lg border border-gray-300 px-5 py-2 font-semibold text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-800">Family Relationships</h3>
        {relationships.length === 0 ? (
          <div className="rounded-lg bg-white p-6 text-gray-600 shadow-md">
            No relationships yet. Add parent, spouse, sibling, or child connections to build the public tree.
          </div>
        ) : (
          relationships.map((relationship) => (
            <div key={relationship.id} className="rounded-lg bg-white p-5 shadow-md">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-lg font-bold text-gray-900">
                    {relationship.person1_name} <span className="text-blue-700">{relationshipLabels[relationship.relationship_type]}</span> {relationship.person2_name}
                  </p>
                  <p className="mt-1 text-sm text-gray-500 capitalize">{relationship.relationship_type} relationship</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEditing(relationship)}
                    className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(relationship.id)}
                    className="rounded bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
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

export default ManageFamilyTree;
