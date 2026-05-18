import { signUp } from '@/lib/actions/auth';

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;

  return (
    <main className="bg-family-cream px-4 py-16">
      <form action={signUp} className="mx-auto max-w-md space-y-4 rounded-xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold">Request family access</h1>
        {params.error && <p className="rounded-lg bg-red-50 p-3 font-semibold text-red-700">{params.error}</p>}
        <input name="full_name" placeholder="Full name" className="w-full rounded-lg border px-4 py-3" required />
        <input name="email" type="email" placeholder="Email" className="w-full rounded-lg border px-4 py-3" required />
        <input name="password" type="password" minLength={8} placeholder="Password" className="w-full rounded-lg border px-4 py-3" required />
        <button className="w-full rounded-full bg-family-green px-6 py-3 font-bold text-white">Create account</button>
      </form>
    </main>
  );
}
