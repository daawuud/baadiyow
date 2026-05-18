import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { getPrivateAccessHeaders, handlePrivateAccessError } from '../utils/auth';

interface Contribution {
  id: number;
  type: string;
  description?: string;
  amount?: string | number | null;
  date: string;
}

const ContributionsPage: React.FC = () => {
  const [contributions, setContributions] = useState<Contribution[]>([]);

  useEffect(() => {
    const fetchContributions = async () => {
      try {
        const response = await axios.get('/api/contributions', {
          headers: getPrivateAccessHeaders()
        });
        setContributions(response.data);
      } catch (error) {
        if (handlePrivateAccessError(error)) return;
        console.error('Error fetching contributions:', error);
      }
    };

    fetchContributions();
  }, []);

  const total = contributions.reduce((sum, item) => {
    const amount = Number(item.amount || 0);
    return Number.isNaN(amount) ? sum : sum + amount;
  }, 0);

  return (
    <main className="bg-[#f6f1e8]">
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Support</p>
        <h1 className="mt-2 text-4xl font-bold text-slate-950">Contributions</h1>
        <div className="mt-8 rounded-2xl bg-emerald-900 p-8 text-white shadow-lg">
          <p className="text-emerald-100">Recorded contribution amount</p>
          <p className="mt-2 text-4xl font-bold text-amber-200">${total.toLocaleString()}</p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {contributions.map((item) => (
            <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">{item.type}</p>
              <h2 className="mt-2 text-xl font-bold text-slate-950">{item.description || 'Family contribution'}</h2>
              <p className="mt-3 text-slate-600">{new Date(item.date).toLocaleDateString()}</p>
              {item.amount && <p className="mt-4 text-2xl font-bold text-emerald-900">${Number(item.amount).toLocaleString()}</p>}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default ContributionsPage;
