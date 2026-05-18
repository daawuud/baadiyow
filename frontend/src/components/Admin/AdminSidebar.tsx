import React from 'react';

interface AdminSidebarProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeSection, setActiveSection }) => {
  const menuItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: '📊' },
    { id: 'homepage', label: 'Homepage Content', icon: '🏠' },
    { id: 'homepage-cards', label: 'Homepage Cards', icon: '▦' },
    { id: 'slider', label: 'Manage Slider', icon: '🖼️' },
    { id: 'announcements', label: 'Announcements', icon: '📢' },
    { id: 'events', label: 'Events', icon: '📅' },
    { id: 'members', label: 'Family Members', icon: '👥' },
    { id: 'family-tree', label: 'Family Tree', icon: '↟' },
    { id: 'contributions', label: 'Contributions', icon: '$' },
    { id: 'family-access', label: 'Family Access', icon: '🔒' },
    { id: 'sidebar', label: 'Sidebar Settings', icon: '⚙️' },
    { id: 'footer', label: 'Footer Settings', icon: '🔗' },
  ];

  return (
    <div className="hidden w-64 flex-shrink-0 bg-gray-800 text-white shadow-lg lg:block">
      <div className="p-6">
        <h2 className="text-2xl font-bold">Admin Panel</h2>
        <p className="text-gray-400 text-sm">Family Website</p>
      </div>

      <nav className="mt-8">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            className={`w-full text-left px-6 py-3 flex items-center gap-3 transition-colors ${
              activeSection === item.id
                ? 'bg-blue-600 text-white border-r-4 border-blue-400'
                : 'text-gray-300 hover:bg-gray-700'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default AdminSidebar;
