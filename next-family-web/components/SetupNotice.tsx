import Link from 'next/link';
import { getMissingSupabaseEnv } from '@/lib/env';

export default function SetupNotice() {
  const missing = getMissingSupabaseEnv();

  return (
    <main className="min-h-screen bg-family-cream px-4 py-16">
      <section className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Setup required</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-950">Connect Supabase first</h1>
        <p className="mt-4 leading-relaxed text-slate-700">
          The Next.js version is running, but Supabase environment variables are not configured yet. Add them to
          <span className="font-mono"> next-family-web/.env.local </span>
          locally, or to Vercel Project Settings in production.
        </p>

        {missing.length > 0 && (
          <div className="mt-6 rounded-xl bg-red-50 p-4">
            <h2 className="font-bold text-red-800">Missing variables</h2>
            <ul className="mt-2 list-disc pl-5 text-sm text-red-700">
              {missing.map((key) => <li key={key}>{key}</li>)}
            </ul>
          </div>
        )}

        <div className="mt-6 rounded-xl bg-slate-50 p-4">
          <p className="font-bold text-slate-900">Create this file:</p>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-4 text-sm text-white">
{`NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000`}
          </pre>
        </div>

        <Link href="/README.md" className="mt-6 inline-flex rounded-full bg-family-green px-6 py-3 font-bold text-white">
          Read setup guide
        </Link>
      </section>
    </main>
  );
}
