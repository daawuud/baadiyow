import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface FamilyUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  note?: string;
  status: 'pending' | 'approved' | 'rejected';
  has_active_session?: boolean;
  active_session_started_at?: string;
  active_session_expires_at?: string;
  last_login_ip?: string;
  last_login_user_agent?: string;
  created_at: string;
  approved_at?: string;
}

const ManageFamilyAccess: React.FC = () => {
  const [users, setUsers] = useState<FamilyUser[]>([]);
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('admin_token');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/api/family-auth/admin/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching family access users:', error);
    }
  };

  const updateStatus = async (id: number, status: FamilyUser['status']) => {
    try {
      await axios.put(`/api/family-auth/admin/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage(`Family access ${status}.`);
      fetchUsers();
    } catch (error: any) {
      setMessage('Error updating access: ' + (error.response?.data?.error || error.message));
    }
  };

  const deleteUser = async (id: number) => {
    if (!confirm('Delete this family access request?')) return;

    try {
      await axios.delete(`/api/family-auth/admin/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Access request deleted.');
      fetchUsers();
    } catch (error: any) {
      setMessage('Error deleting request: ' + (error.response?.data?.error || error.message));
    }
  };

  const forceLogout = async (id: number, name: string) => {
    if (!confirm(`Force ${name} to logout from their active family session?`)) return;

    try {
      await axios.put(`/api/family-auth/admin/${id}/logout`, null, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage(`${name} has been logged out.`);
      fetchUsers();
    } catch (error: any) {
      setMessage('Error forcing logout: ' + (error.response?.data?.error || error.message));
    }
  };

  const statusClass = (status: FamilyUser['status']) => {
    if (status === 'approved') return 'bg-green-100 text-green-700';
    if (status === 'rejected') return 'bg-red-100 text-red-700';
    return 'bg-amber-100 text-amber-800';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Family Access</h2>
        <p className="mt-2 text-gray-600">
          Approve family members before they can view private pages like Members, Family Tree, and Contributions.
        </p>
      </div>

      {message && (
        <div className={`rounded p-4 ${message.startsWith('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {users.length === 0 ? (
        <div className="rounded-lg bg-white p-6 text-gray-600 shadow-md">No family access requests yet.</div>
      ) : (
        <div className="space-y-4">
          {users.map((user) => (
            <article key={user.id} className="rounded-lg bg-white p-5 shadow-md">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-xl font-bold text-gray-900">{user.name}</h3>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass(user.status)}`}>
                      {user.status}
                    </span>
                    {user.has_active_session && (
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                        Active session
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-gray-600">{user.email}</p>
                  {user.phone && <p className="text-gray-600">{user.phone}</p>}
                  {user.note && <p className="mt-3 max-w-3xl rounded-lg bg-gray-50 p-3 text-sm text-gray-700">{user.note}</p>}
                  {user.has_active_session && (
                    <div className="mt-3 max-w-3xl rounded-lg bg-blue-50 p-3 text-sm text-blue-900">
                      <p className="font-bold">Current login session</p>
                      {user.active_session_started_at && <p>Started: {new Date(user.active_session_started_at).toLocaleString()}</p>}
                      {user.active_session_expires_at && <p>Expires: {new Date(user.active_session_expires_at).toLocaleString()}</p>}
                      {user.last_login_ip && <p>IP: {user.last_login_ip}</p>}
                    </div>
                  )}
                  <p className="mt-3 text-xs font-semibold text-gray-500">
                    Requested {new Date(user.created_at).toLocaleString()}
                    {user.approved_at ? ` · Approved ${new Date(user.approved_at).toLocaleString()}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => updateStatus(user.id, 'approved')} className="rounded bg-green-600 px-4 py-2 text-sm font-bold text-white hover:bg-green-700">
                    Approve
                  </button>
                  <button type="button" onClick={() => updateStatus(user.id, 'rejected')} className="rounded bg-amber-600 px-4 py-2 text-sm font-bold text-white hover:bg-amber-700">
                    Reject
                  </button>
                  {user.has_active_session && (
                    <button type="button" onClick={() => forceLogout(user.id, user.name)} className="rounded bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-900">
                      Force Logout
                    </button>
                  )}
                  <button type="button" onClick={() => deleteUser(user.id)} className="rounded bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700">
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageFamilyAccess;
