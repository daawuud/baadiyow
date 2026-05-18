import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { clearFamilySession, getPrivateAccessHeaders, handlePrivateAccessError, notifyAuthChanged } from '../utils/auth';

interface FamilyProfileData {
  id: number;
  name: string;
  email: string;
  phone?: string;
  note?: string;
  status: string;
  created_at?: string;
  approved_at?: string;
}

const FamilyProfile: React.FC = () => {
  const [profile, setProfile] = useState<FamilyProfileData | null>(null);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', note: '' });
  const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [profileMessage, setProfileMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get('/api/family-auth/me', {
        headers: getPrivateAccessHeaders()
      });
      setProfile(response.data);
      setProfileForm({
        name: response.data.name || '',
        phone: response.data.phone || '',
        note: response.data.note || ''
      });
    } catch (error) {
      if (handlePrivateAccessError(error)) return;
      console.error('Error fetching family profile:', error);
    }
  };

  const handleProfileSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setProfileMessage('');

    try {
      const response = await axios.put('/api/family-auth/me', profileForm, {
        headers: getPrivateAccessHeaders()
      });
      setProfile(response.data);
      localStorage.setItem('family_user', JSON.stringify({
        id: response.data.id,
        name: response.data.name,
        email: response.data.email,
        status: response.data.status
      }));
      notifyAuthChanged();
      setProfileMessage('Profile updated successfully.');
    } catch (error: any) {
      if (handlePrivateAccessError(error)) return;
      setProfileMessage(error.response?.data?.error || 'Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordMessage('');

    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordMessage('New password and confirmation do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.put('/api/family-auth/change-password', {
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password
      }, {
        headers: getPrivateAccessHeaders()
      });
      if (response.data?.token) {
        localStorage.setItem('family_token', response.data.token);
        notifyAuthChanged();
      }
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
      setPasswordMessage('Password changed successfully.');
    } catch (error: any) {
      if (handlePrivateAccessError(error)) return;
      setPasswordMessage(error.response?.data?.error || 'Error changing password');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await axios.post('/api/family-auth/logout', null, {
        headers: getPrivateAccessHeaders()
      });
    } catch (error) {
      console.error('Error ending family session:', error);
    }
    clearFamilySession();
    window.location.href = '/family-login';
  };

  return (
    <main className="bg-[#f6f1e8] px-4 py-16">
      <section className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Family account</p>
            <h1 className="mt-2 text-4xl font-bold text-slate-950">My Profile</h1>
            <p className="mt-3 text-slate-600">Manage your family login profile and password.</p>
          </div>
          <button type="button" onClick={logout} className="rounded-full bg-slate-900 px-6 py-3 font-bold text-white hover:bg-slate-800">
            Logout
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <form onSubmit={handleProfileSubmit} className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-950">Profile details</h2>
            {profileMessage && (
              <div className={`mt-4 rounded-lg p-4 font-semibold ${profileMessage.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {profileMessage}
              </div>
            )}

            <div className="mt-6 space-y-4">
              <label className="block">
                <span className="text-sm font-bold text-slate-700">Name</span>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(event) => setProfileForm({ ...profileForm, name: event.target.value })}
                  className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3"
                  required
                />
              </label>

              <label className="block">
                <span className="text-sm font-bold text-slate-700">Email</span>
                <input
                  type="email"
                  value={profile?.email || ''}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500"
                  disabled
                />
              </label>

              <label className="block">
                <span className="text-sm font-bold text-slate-700">Phone</span>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(event) => setProfileForm({ ...profileForm, phone: event.target.value })}
                  className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3"
                />
              </label>

              <label className="block">
                <span className="text-sm font-bold text-slate-700">Family connection note</span>
                <textarea
                  value={profileForm.note}
                  onChange={(event) => setProfileForm({ ...profileForm, note: event.target.value })}
                  rows={4}
                  className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3"
                />
              </label>
            </div>

            <button type="submit" disabled={loading} className="mt-6 rounded-full bg-emerald-700 px-7 py-3 font-bold text-white hover:bg-emerald-800 disabled:opacity-50">
              Save Profile
            </button>
          </form>

          <form onSubmit={handlePasswordSubmit} className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-950">Change password</h2>
            <p className="mt-2 text-sm text-slate-600">Use at least 8 characters for the new password.</p>

            {passwordMessage && (
              <div className={`mt-4 rounded-lg p-4 font-semibold ${passwordMessage.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {passwordMessage}
              </div>
            )}

            <div className="mt-6 space-y-4">
              <input
                type="password"
                placeholder="Current password"
                value={passwordForm.current_password}
                onChange={(event) => setPasswordForm({ ...passwordForm, current_password: event.target.value })}
                className="w-full rounded-lg border border-slate-200 px-4 py-3"
                required
              />
              <input
                type="password"
                placeholder="New password"
                value={passwordForm.new_password}
                onChange={(event) => setPasswordForm({ ...passwordForm, new_password: event.target.value })}
                className="w-full rounded-lg border border-slate-200 px-4 py-3"
                required
              />
              <input
                type="password"
                placeholder="Confirm new password"
                value={passwordForm.confirm_password}
                onChange={(event) => setPasswordForm({ ...passwordForm, confirm_password: event.target.value })}
                className="w-full rounded-lg border border-slate-200 px-4 py-3"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="mt-6 rounded-full bg-emerald-700 px-7 py-3 font-bold text-white hover:bg-emerald-800 disabled:opacity-50">
              Change Password
            </button>
          </form>
        </div>
      </section>
    </main>
  );
};

export default FamilyProfile;
