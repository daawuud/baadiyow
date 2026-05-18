import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

interface Member {
  id: number;
  name: string;
  email?: string;
  relationship?: string;
  bio?: string;
  profile_image_url?: string;
  memorial_audio_url?: string;
  gender?: string;
  birth_date?: string;
  death_date?: string;
  is_alive?: boolean;
  is_root_ancestor?: boolean;
}

const emptyMember = {
  name: '',
  email: '',
  relationship: '',
  bio: '',
  profile_image_url: '',
  memorial_audio_url: '',
  gender: '',
  birth_date: '',
  death_date: '',
  is_alive: true,
  is_root_ancestor: false
};

const familyRoles = [
  'Main ancestor',
  'Father',
  'Mother',
  'Husband',
  'Wife',
  'Son',
  'Daughter',
  'Brother',
  'Sister',
  'Grandfather',
  'Grandmother',
  'Grandson',
  'Granddaughter',
  'Great-grandson',
  'Great-granddaughter',
  'Uncle',
  'Aunt',
  'Nephew',
  'Niece',
  'Cousin',
  'In-law',
  'Unknown',
  'Other'
];

const ManageMembers: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [newMember, setNewMember] = useState(emptyMember);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [audioUploading, setAudioUploading] = useState(false);
  const [bulkAudioUploading, setBulkAudioUploading] = useState(false);
  const [bulkApplying, setBulkApplying] = useState(false);
  const [bulkMemorialAudioUrl, setBulkMemorialAudioUrl] = useState('');
  const [bulkOverwriteAudio, setBulkOverwriteAudio] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const adminHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem('admin_token') || ''}`
  });

  const handleAdminAccessError = (error: any, fallbackMessage: string) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      setMessage('Your admin session expired. Please log in again.');
      navigate('/admin/login');
      return;
    }

    setMessage(fallbackMessage + (error.response?.data?.error || error.message));
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const response = await axios.get('/api/members', {
        headers: adminHeaders()
      });
      setMembers(response.data);
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const activeMember = editingMember || newMember;

  const setActiveMember = (updates: Partial<typeof emptyMember>) => {
    if (editingMember) {
      setEditingMember({ ...editingMember, ...updates });
    } else {
      setNewMember({ ...newMember, ...updates });
    }
  };

  const normalizePayload = (member: typeof emptyMember | Member) => ({
    name: member.name,
    email: member.email || '',
    relationship: member.relationship || '',
    bio: member.bio || '',
    profile_image_url: member.profile_image_url || '',
    memorial_audio_url: member.memorial_audio_url || '',
    gender: member.gender || '',
    birth_date: member.birth_date || null,
    death_date: member.is_alive ? null : member.death_date || null,
    is_alive: member.is_alive !== false,
    is_root_ancestor: Boolean(member.is_root_ancestor)
  });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (editingMember) {
        await axios.put(`/api/members/${editingMember.id}`, normalizePayload(editingMember), {
          headers: adminHeaders()
        });
        setEditingMember(null);
        setMessage('Member updated successfully!');
      } else {
        await axios.post('/api/members', normalizePayload(newMember), {
          headers: adminHeaders()
        });
        setNewMember(emptyMember);
        setMessage('Member added successfully!');
      }
      fetchMembers();
    } catch (error: any) {
      handleAdminAccessError(error, 'Error saving member: ');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMember = async (id: number) => {
    if (!confirm('Delete this member?')) return;

    try {
      await axios.delete(`/api/members/${id}`, {
        headers: adminHeaders()
      });
      setMessage('Member deleted!');
      fetchMembers();
    } catch (error: any) {
      handleAdminAccessError(error, 'Error deleting member: ');
    }
  };

  const handleProfileImageUpload = async (file: File | null) => {
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);
    setMessage('');

    try {
      const response = await axios.post('/api/uploads/image', formData, {
        headers: {
          ...adminHeaders(),
          'Content-Type': 'multipart/form-data'
        }
      });
      setActiveMember({ profile_image_url: response.data.url });
      setMessage('Profile image uploaded successfully!');
    } catch (error: any) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        setMessage('Your admin session expired. Please log in again, then upload the image.');
        navigate('/admin/login');
        return;
      }

      setMessage('Error uploading profile image: ' + (error.response?.data?.error || error.message));
    } finally {
      setUploading(false);
    }
  };

  const handleMemorialAudioUpload = async (file: File | null) => {
    if (!file) return;

    const formData = new FormData();
    formData.append('audio', file);
    setAudioUploading(true);
    setMessage('');

    try {
      const response = await axios.post('/api/uploads/audio', formData, {
        headers: {
          ...adminHeaders(),
          'Content-Type': 'multipart/form-data'
        }
      });
      setActiveMember({ memorial_audio_url: response.data.url });
      setMessage('Memorial audio uploaded successfully!');
    } catch (error: any) {
      handleAdminAccessError(error, 'Error uploading memorial audio: ');
    } finally {
      setAudioUploading(false);
    }
  };

  const handleBulkMemorialAudioUpload = async (file: File | null) => {
    if (!file) return;

    const formData = new FormData();
    formData.append('audio', file);
    setBulkAudioUploading(true);
    setMessage('');

    try {
      const response = await axios.post('/api/uploads/audio', formData, {
        headers: {
          ...adminHeaders(),
          'Content-Type': 'multipart/form-data'
        }
      });
      setBulkMemorialAudioUrl(response.data.url);
      setMessage('Bulk memorial audio uploaded successfully. Apply it when ready.');
    } catch (error: any) {
      handleAdminAccessError(error, 'Error uploading bulk memorial audio: ');
    } finally {
      setBulkAudioUploading(false);
    }
  };

  const handleApplyBulkMemorialAudio = async () => {
    if (!bulkMemorialAudioUrl) {
      setMessage('Please upload or enter a memorial audio URL first.');
      return;
    }

    const actionText = bulkOverwriteAudio
      ? 'This will replace memorial audio for all In Memory members. Continue?'
      : 'This will add memorial audio only to In Memory members who do not already have audio. Continue?';

    if (!confirm(actionText)) return;

    setBulkApplying(true);
    setMessage('');

    try {
      const response = await axios.put('/api/members/memorial-audio/bulk', {
        memorial_audio_url: bulkMemorialAudioUrl,
        overwrite: bulkOverwriteAudio
      }, {
        headers: adminHeaders()
      });
      setMessage(`Memorial audio applied to ${response.data.updated_count} In Memory member(s).`);
      fetchMembers();
    } catch (error: any) {
      handleAdminAccessError(error, 'Error applying bulk memorial audio: ');
    } finally {
      setBulkApplying(false);
    }
  };

  const startEditing = (member: Member) => {
    setEditingMember({
      ...member,
      email: member.email || '',
      relationship: member.relationship || '',
      bio: member.bio || '',
      profile_image_url: member.profile_image_url || '',
      memorial_audio_url: member.memorial_audio_url || '',
      gender: member.gender || '',
      birth_date: member.birth_date ? member.birth_date.slice(0, 10) : '',
      death_date: member.death_date ? member.death_date.slice(0, 10) : '',
      is_alive: member.is_alive !== false,
      is_root_ancestor: Boolean(member.is_root_ancestor)
    });
  };

  const formatYears = (member: Member) => {
    const birthYear = member.birth_date ? new Date(member.birth_date).getFullYear() : '';
    const deathYear = member.death_date ? new Date(member.death_date).getFullYear() : '';
    if (birthYear && deathYear) return `${birthYear} - ${deathYear}`;
    if (birthYear) return `Born ${birthYear}`;
    if (deathYear) return `Passed ${deathYear}`;
    return '';
  };

  const activeRole = activeMember.relationship || '';
  const roleSelectValue = !activeRole || familyRoles.includes(activeRole) ? activeRole : 'Other';
  const showCustomRole = roleSelectValue === 'Other';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Manage Family Members</h2>
        <p className="mt-2 text-gray-600">
          Add living and deceased family members, mark the main ancestor, and prepare richer family tree records.
        </p>
      </div>

      {message && (
        <div className={`p-4 rounded ${message.includes('successfully') || message.includes('deleted') || message.includes('applied') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message}
        </div>
      )}

      <section className="rounded-lg border border-amber-200 bg-amber-50 p-6 shadow-sm">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Bulk Memorial Audio</h3>
            <p className="mt-2 text-sm text-gray-600">
              Upload one audio file and apply it to all In Memory members at once.
            </p>
          </div>
          <span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-amber-900">
            {members.filter((member) => member.is_alive === false).length} In Memory members
          </span>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div>
            <label className="mb-2 block text-sm font-bold text-gray-700">Upload shared memorial audio</label>
            <input
              type="file"
              accept="audio/*"
              onChange={(event) => handleBulkMemorialAudioUpload(event.target.files?.[0] || null)}
              className="w-full rounded-lg border border-amber-200 bg-white px-4 py-2 text-sm text-gray-700"
            />
            {bulkAudioUploading && <p className="mt-2 text-sm font-semibold text-blue-600">Uploading audio...</p>}
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-gray-700">Or paste shared audio URL</span>
            <input
              type="text"
              value={bulkMemorialAudioUrl}
              onChange={(event) => setBulkMemorialAudioUrl(event.target.value)}
              placeholder="/uploads/example-audio.mp3"
              className="w-full rounded-lg border border-amber-200 bg-white px-4 py-2"
            />
          </label>
        </div>

        {bulkMemorialAudioUrl && (
          <audio controls loop src={bulkMemorialAudioUrl} className="mt-4 w-full">
            Your browser does not support audio playback.
          </audio>
        )}

        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <label className="flex items-center gap-3 text-sm font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={bulkOverwriteAudio}
              onChange={(event) => setBulkOverwriteAudio(event.target.checked)}
              className="h-5 w-5"
            />
            Replace existing memorial audio too
          </label>

          <button
            type="button"
            onClick={handleApplyBulkMemorialAudio}
            disabled={bulkApplying || !bulkMemorialAudioUrl}
            className="rounded-lg bg-amber-600 px-6 py-3 font-bold text-white transition-colors hover:bg-amber-700 disabled:opacity-50"
          >
            {bulkApplying ? 'Applying...' : 'Apply to In Memory Members'}
          </button>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-lg bg-white p-6 shadow-md">
        <h3 className="text-xl font-bold text-gray-800">{editingMember ? 'Edit Family Member' : 'Add Family Member'}</h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <input
            type="text"
            placeholder="Name"
            value={activeMember.name}
            onChange={(event) => setActiveMember({ name: event.target.value })}
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
            required
          />

          <input
            type="email"
            placeholder="Email"
            value={activeMember.email || ''}
            onChange={(event) => setActiveMember({ email: event.target.value })}
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
          />

          <select
            value={activeMember.gender || ''}
            onChange={(event) => setActiveMember({ gender: event.target.value })}
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
          >
            <option value="">Sex</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>

          <div className="space-y-3">
            <select
              value={roleSelectValue}
              onChange={(event) => setActiveMember({ relationship: event.target.value === 'Other' ? '' : event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-4 py-2"
            >
              <option value="">Family role</option>
              {familyRoles.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
            {showCustomRole && (
              <input
                type="text"
                placeholder="Enter custom or unknown role"
                value={familyRoles.includes(activeRole) ? '' : activeRole}
                onChange={(event) => setActiveMember({ relationship: event.target.value })}
                className="w-full rounded-lg border border-gray-300 px-4 py-2"
              />
            )}
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-gray-700">Birth date</span>
            <input
              type="date"
              value={activeMember.birth_date || ''}
              onChange={(event) => setActiveMember({ birth_date: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-4 py-2"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-gray-700">Death date</span>
            <input
              type="date"
              value={activeMember.death_date || ''}
              onChange={(event) => setActiveMember({ death_date: event.target.value })}
              disabled={activeMember.is_alive !== false}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 disabled:bg-gray-100"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4 md:grid-cols-2">
          <label className="flex items-center gap-3 font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={activeMember.is_alive !== false}
              onChange={(event) => setActiveMember({ is_alive: event.target.checked, death_date: event.target.checked ? '' : activeMember.death_date || '' })}
              className="h-5 w-5"
            />
            This person is living
          </label>

          <label className="flex items-center gap-3 font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={Boolean(activeMember.is_root_ancestor)}
              onChange={(event) => setActiveMember({ is_root_ancestor: event.target.checked })}
              className="h-5 w-5"
            />
            Main family ancestor
          </label>
        </div>

        <textarea
          placeholder="Bio or family notes"
          value={activeMember.bio || ''}
          onChange={(event) => setActiveMember({ bio: event.target.value })}
          rows={4}
          className="w-full rounded-lg border border-gray-300 px-4 py-2"
        />

        <input
          type="text"
          placeholder="Profile Image URL"
          value={activeMember.profile_image_url || ''}
          onChange={(event) => setActiveMember({ profile_image_url: event.target.value })}
          className="w-full rounded-lg border border-gray-300 px-4 py-2"
        />

        <input
          type="text"
          placeholder="Memorial Audio URL"
          value={activeMember.memorial_audio_url || ''}
          onChange={(event) => setActiveMember({ memorial_audio_url: event.target.value })}
          className="w-full rounded-lg border border-gray-300 px-4 py-2"
        />

        <div className="rounded-lg border border-dashed border-gray-300 p-4">
          <label className="mb-2 block text-sm font-bold text-gray-700">Upload Profile Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => handleProfileImageUpload(event.target.files?.[0] || null)}
            className="w-full text-sm text-gray-700"
          />
          <p className="mt-2 text-xs text-gray-500">
            Uploads are saved to /uploads and the profile image URL is filled automatically. Max size: 5MB.
          </p>
          {uploading && <p className="mt-2 text-sm font-semibold text-blue-600">Uploading image...</p>}
          {activeMember.profile_image_url && (
            <img src={activeMember.profile_image_url} alt="Profile preview" className="mt-4 h-40 w-full rounded-lg object-cover" />
          )}
        </div>

        <div className="rounded-lg border border-dashed border-amber-300 bg-amber-50/60 p-4">
          <label className="mb-2 block text-sm font-bold text-gray-700">Upload Memorial Audio</label>
          <input
            type="file"
            accept="audio/*"
            onChange={(event) => handleMemorialAudioUpload(event.target.files?.[0] || null)}
            className="w-full text-sm text-gray-700"
          />
          <p className="mt-2 text-xs text-gray-500">
            Optional for In Memory members. Supported audio files include MP3, WAV, M4A, OGG, AAC, and WebM. Max size: 20MB.
          </p>
          {audioUploading && <p className="mt-2 text-sm font-semibold text-blue-600">Uploading audio...</p>}
          {activeMember.memorial_audio_url && (
            <audio controls loop src={activeMember.memorial_audio_url} className="mt-4 w-full">
              Your browser does not support audio playback.
            </audio>
          )}
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-lg bg-blue-600 py-2 font-bold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : editingMember ? 'Save Member' : 'Add Member'}
          </button>
          {editingMember && (
            <button
              type="button"
              onClick={() => setEditingMember(null)}
              className="rounded-lg border border-gray-300 px-5 py-2 font-semibold text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-800">Family Members</h3>
        {members.length === 0 ? (
          <p className="text-gray-600">No members yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {members.map((member) => (
              <div key={member.id} className={`rounded-lg p-4 shadow-md ${member.is_alive === false ? 'border border-amber-200 bg-amber-50' : 'bg-white'}`}>
                {member.profile_image_url && (
                  <img src={member.profile_image_url} alt={member.name} className="mb-3 h-36 w-full rounded-lg object-cover" />
                )}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-gray-800">{member.is_alive === false ? `Late ${member.name}` : member.name}</h4>
                    <p className="text-sm text-gray-600">{member.relationship}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs font-bold">
                    {member.is_root_ancestor && <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">Main ancestor</span>}
                    {member.is_alive === false && <span className="rounded-full bg-amber-200 px-3 py-1 text-amber-900">In memory</span>}
                  </div>
                </div>
                {formatYears(member) && <p className="mt-2 text-sm font-semibold text-gray-600">{formatYears(member)}</p>}
                {member.email && <p className="mt-2 text-sm text-gray-600">{member.email}</p>}
                {member.bio && <p className="mt-2 line-clamp-4 text-xs text-gray-500">{member.bio}</p>}
                {member.memorial_audio_url && member.is_alive === false && (
                  <audio controls loop src={member.memorial_audio_url} className="mt-3 w-full">
                    Your browser does not support audio playback.
                  </audio>
                )}
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEditing(member)}
                    className="rounded bg-blue-600 px-4 py-1 text-sm text-white hover:bg-blue-700"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteMember(member.id)}
                    className="rounded bg-red-600 px-4 py-1 text-sm text-white hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageMembers;
