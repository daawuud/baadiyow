import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const JoinFamily: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    note: ''
  });
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setIsSuccess(false);

    try {
      const response = await axios.post('/api/family-auth/register', formData);
      setMessage(response.data.message);
      setIsSuccess(true);
      setFormData({ name: '', email: '', phone: '', password: '', note: '' });
    } catch (error: any) {
      setMessage(error.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-[#f6f1e8] px-4 py-16">
      <section className="mx-auto max-w-2xl rounded-lg bg-white p-8 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Request access</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">Join Family Network</h1>
        <p className="mt-3 text-slate-600">Submit your request. An admin will review and approve family access.</p>

        {message && (
          <div className={`mt-5 rounded-lg p-4 font-semibold ${isSuccess ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <input
              type="text"
              placeholder="Full name"
              value={formData.name}
              onChange={(event) => setFormData({ ...formData, name: event.target.value })}
              className="w-full rounded-lg border border-slate-200 px-4 py-3"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(event) => setFormData({ ...formData, email: event.target.value })}
              className="w-full rounded-lg border border-slate-200 px-4 py-3"
              required
            />
            <input
              type="text"
              placeholder="Phone"
              value={formData.phone}
              onChange={(event) => setFormData({ ...formData, phone: event.target.value })}
              className="w-full rounded-lg border border-slate-200 px-4 py-3"
            />
            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(event) => setFormData({ ...formData, password: event.target.value })}
              className="w-full rounded-lg border border-slate-200 px-4 py-3"
              required
            />
          </div>
          <textarea
            placeholder="Tell the admin how you are connected to the family"
            value={formData.note}
            onChange={(event) => setFormData({ ...formData, note: event.target.value })}
            rows={4}
            className="w-full rounded-lg border border-slate-200 px-4 py-3"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-emerald-700 px-6 py-3 font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {loading ? 'Submitting...' : 'Request Access'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already approved? <Link to="/family-login" className="font-bold text-emerald-700">Login here</Link>
        </p>
      </section>
    </main>
  );
};

export default JoinFamily;
