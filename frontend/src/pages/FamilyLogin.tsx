import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { notifyAuthChanged } from '../utils/auth';

const FamilyLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [activeSession, setActiveSession] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const completeLogin = async (force = false) => {
    setLoading(true);
    setMessage('');

    try {
      const response = await axios.post('/api/family-auth/login', { email, password, force });
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      localStorage.setItem('family_token', response.data.token);
      localStorage.setItem('family_user', JSON.stringify(response.data.user));
      notifyAuthChanged();
      navigate('/family-tree');
    } catch (error: any) {
      if (error.response?.status === 409 && error.response?.data?.code === 'ACTIVE_SESSION') {
        setActiveSession(error.response.data.session || {});
        setMessage('');
      } else {
        setActiveSession(null);
        setMessage(error.response?.data?.error || 'Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setActiveSession(null);
    await completeLogin(false);
  };

  const handleCancelNewSession = () => {
    setActiveSession(null);
    setPassword('');
    setMessage('Login cancelled. The existing session is still active.');
  };

  const formatSessionTime = (value?: string) => {
    if (!value) return 'Unknown';
    return new Date(value).toLocaleString();
  };

  return (
    <main className="bg-[#f6f1e8] px-4 py-16">
      <section className="mx-auto max-w-md rounded-lg bg-white p-8 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Private family access</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">Family Login</h1>
        <p className="mt-3 text-slate-600">Approved family members can view private family pages.</p>

        {message && <div className="mt-5 rounded-lg bg-red-100 p-4 font-semibold text-red-700">{message}</div>}

        {activeSession && (
          <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-5 text-slate-800">
            <h2 className="text-lg font-bold text-slate-950">Another session is already active</h2>
            <p className="mt-2 text-sm text-slate-700">
              This family account is already logged in somewhere else. You can continue here and log out the other session, or cancel and keep the current session active.
            </p>
            <div className="mt-4 space-y-1 text-sm text-slate-600">
              <p><span className="font-bold text-slate-800">Started:</span> {formatSessionTime(activeSession.started_at)}</p>
              <p><span className="font-bold text-slate-800">Expires:</span> {formatSessionTime(activeSession.expires_at)}</p>
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={loading}
                onClick={() => completeLogin(true)}
                className="rounded-full bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {loading ? 'Continuing...' : 'Continue here'}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleCancelNewSession}
                className="rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-white disabled:opacity-50"
              >
                Cancel login
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-lg border border-slate-200 px-4 py-3"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-lg border border-slate-200 px-4 py-3"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-emerald-700 px-6 py-3 font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Need access? <Link to="/join-family" className="font-bold text-emerald-700">Request family access</Link>
        </p>
      </section>
    </main>
  );
};

export default FamilyLogin;
