import React from 'react';

interface AdminHeaderProps {
  user: any;
  onLogout: () => void;
  activeSection: string;
  setActiveSection: (section: string) => void;
}

const menuItems = [
  { id: 'overview', label: 'Overview' },
  { id: 'homepage', label: 'Homepage' },
  { id: 'homepage-cards', label: 'Cards' },
  { id: 'slider', label: 'Slider' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'events', label: 'Events' },
  { id: 'members', label: 'Members' },
  { id: 'family-tree', label: 'Family Tree' },
  { id: 'contributions', label: 'Contributions' },
  { id: 'family-access', label: 'Access' },
  { id: 'sidebar', label: 'Sidebar' },
  { id: 'footer', label: 'Footer' },
];

const AdminHeader: React.FC<AdminHeaderProps> = ({ user, onLogout, activeSection, setActiveSection }) => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="flex justify-between items-center px-8 py-4">
        <h1 className="text-2xl font-bold text-gray-800">Family Website Admin</h1>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-gray-800 font-semibold">{user?.username}</p>
            <p className="text-gray-600 text-sm capitalize">{user?.role}</p>
          </div>
          <button
            onClick={onLogout}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
      <nav className="border-t border-gray-100 px-8 py-3">
        <div className="flex flex-wrap gap-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`px-3 py-2 rounded text-sm font-semibold transition-colors ${
                activeSection === item.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
};

export default AdminHeader;
