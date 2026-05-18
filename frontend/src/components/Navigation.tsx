import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { AUTH_CHANGED_EVENT } from '../utils/auth';

interface NavigationProps {
  isMenuOpen: boolean;
  setIsMenuOpen: (isOpen: boolean) => void;
}

const Navigation: React.FC<NavigationProps> = ({ isMenuOpen, setIsMenuOpen }) => {
  const [hasPrivateAccess, setHasPrivateAccess] = useState(false);
  const [hasFamilyLogin, setHasFamilyLogin] = useState(false);

  useEffect(() => {
    const syncAccess = () => {
      const familyToken = localStorage.getItem('family_token');
      setHasFamilyLogin(Boolean(familyToken));
      setHasPrivateAccess(Boolean(familyToken || localStorage.getItem('admin_token')));
    };

    syncAccess();
    window.addEventListener('storage', syncAccess);
    window.addEventListener('focus', syncAccess);
    window.addEventListener(AUTH_CHANGED_EVENT, syncAccess);

    return () => {
      window.removeEventListener('storage', syncAccess);
      window.removeEventListener('focus', syncAccess);
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAccess);
    };
  }, []);

  const publicItems = [
    { label: 'Home', path: '/' },
    { label: 'About Family', path: '/about-family' },
    { label: 'News', path: '/news' },
    { label: 'Events', path: '/events' },
    { label: 'Contact', path: '/contact' },
  ];
  const privateItems = [
    { label: 'Family Tree', path: '/family-tree' },
    { label: 'Members', path: '/members' },
    { label: 'Contributions', path: '/contributions' },
  ];
  const accountItems = hasFamilyLogin ? [{ label: 'My Profile', path: '/family-profile' }] : [];
  const menuItems = hasPrivateAccess
    ? [...publicItems.slice(0, 2), ...privateItems, ...publicItems.slice(2), ...accountItems]
    : [...publicItems, { label: 'Family Login', path: '/family-login' }];

  return (
    <nav className="sticky top-0 z-40 bg-slate-950 text-white shadow-lg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Hamburger Menu Button */}
          <button
            className="lg:hidden flex flex-col space-y-1"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <span className={`block w-6 h-0.5 bg-white transition-transform ${isMenuOpen ? 'rotate-45 translate-y-1.5' : ''}`}></span>
            <span className={`block w-6 h-0.5 bg-white transition-opacity ${isMenuOpen ? 'opacity-0' : ''}`}></span>
            <span className={`block w-6 h-0.5 bg-white transition-transform ${isMenuOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></span>
          </button>

          {/* Desktop Menu */}
          <ul className="hidden lg:flex items-center gap-2">
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) => `rounded-full px-3 py-2 text-sm font-semibold transition-colors hover:bg-white/10 hover:text-amber-200 ${isActive ? 'bg-white/10 text-amber-200' : 'text-slate-200'}`}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden">
            <ul className="flex flex-col space-y-4 py-4">
              {menuItems.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) => `block rounded px-2 py-1 transition-colors hover:bg-white/10 hover:text-amber-200 ${isActive ? 'bg-white/10 text-amber-200' : ''}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
