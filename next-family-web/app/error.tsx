'use client';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="min-h-screen bg-family-cream px-4 py-20">
      <div className="mx-auto max-w-xl rounded-xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-red-700">Something went wrong</h1>
        <p className="mt-3 text-slate-600">{error.message}</p>
        <button onClick={reset} className="mt-6 rounded-full bg-family-green px-6 py-3 font-bold text-white">
          Try again
        </button>
      </div>
    </main>
  );
}
