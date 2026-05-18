import Link from 'next/link';
import { signOut } from '@/lib/actions/auth';
import { getCurrentUser } from '@/lib/auth';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/family-members', label: 'Members' },
  { href: '/family-tree', label: 'Family Tree' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/news', label: 'News' }
];

export default async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-family-green text-white shadow-lg">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <Link href="/" className="text-xl font-bold text-family-gold">
          Family Web
        </Link>
        <nav className="flex flex-wrap items-center gap-2">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-full px-3 py-2 text-sm font-semibold text-white/90 hover:bg-white/10">
              {item.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link href="/admin/dashboard" className="rounded-full bg-white/10 px-3 py-2 text-sm font-semibold hover:bg-white/20">
                Admin
              </Link>
              <form action={signOut}>
                <button className="rounded-full bg-family-gold px-4 py-2 text-sm font-bold text-slate-950 hover:bg-yellow-300">
                  Logout
                </button>
              </form>
            </>
          ) : (
            <Link href="/auth/login" className="rounded-full bg-family-gold px-4 py-2 text-sm font-bold text-slate-950 hover:bg-yellow-300">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
