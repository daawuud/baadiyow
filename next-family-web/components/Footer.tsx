export default function Footer() {
  return (
    <footer className="bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-3">
        <div>
          <h2 className="font-bold text-family-gold">Family Web</h2>
          <p className="mt-3 text-sm text-slate-300">A secure family network for history, members, stories, and shared memories.</p>
        </div>
        <div>
          <h2 className="font-bold">Contact</h2>
          <p className="mt-3 text-sm text-slate-300">Add your committee email and phone in future settings.</p>
        </div>
        <div>
          <h2 className="font-bold">Privacy</h2>
          <p className="mt-3 text-sm text-slate-300">Private family data is protected by Supabase Auth and row-level security.</p>
        </div>
      </div>
    </footer>
  );
}
