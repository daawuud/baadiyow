import Link from 'next/link';

export default function OfflinePage() {
  return (
    <main className="min-h-screen bg-family-cream px-4 py-20">
      <section className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Offline</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-950">You are offline</h1>
        <p className="mt-4 leading-relaxed text-slate-600">
          The Family Web app is installed, but this page needs internet access to load fresh family content.
        </p>
        <Link href="/" className="mt-6 inline-flex rounded-full bg-family-green px-6 py-3 font-bold text-white">
          Try home page
        </Link>
      </section>
    </main>
  );
}
