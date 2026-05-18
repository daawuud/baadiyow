import Link from 'next/link';
import { signIn } from '@/lib/actions/auth';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;

  return (
    <main className="bg-family-cream px-4 py-16">
      <form action={signIn} className="mx-auto max-w-md space-y-4 rounded-xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold">Login</h1>
        {params.message && <p className="rounded-lg bg-emerald-50 p-3 font-semibold text-emerald-800">{params.message}</p>}
        {params.error && <p className="rounded-lg bg-red-50 p-3 font-semibold text-red-700">{params.error}</p>}
        <input name="email" type="email" placeholder="Email" className="w-full rounded-lg border px-4 py-3" required />
        <input name="password" type="password" placeholder="Password" className="w-full rounded-lg border px-4 py-3" required />
        <button className="w-full rounded-full bg-family-green px-6 py-3 font-bold text-white">Login</button>
        <p className="text-center text-sm text-slate-600">
          Need access? <Link href="/auth/signup" className="font-bold text-emerald-800">Create account</Link>
        </p>
      </form>
    </main>
  );
}
