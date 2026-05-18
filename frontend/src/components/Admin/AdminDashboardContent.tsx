import React from 'react';
import AdminOverview from './sections/AdminOverview';
import ManageHomepage from './sections/ManageHomepage';
import ManageHomepageCards from './sections/ManageHomepageCards';
import ManageSlider from './sections/ManageSlider';
import ManageAnnouncements from './sections/ManageAnnouncements';
import ManageEvents from './sections/ManageEvents';
import ManageMembers from './sections/ManageMembers';
import ManageFamilyTree from './sections/ManageFamilyTree';
import ManageContributions from './sections/ManageContributions';
import ManageFamilyAccess from './sections/ManageFamilyAccess';
import ManageSidebar from './sections/ManageSidebar';
import ManageFooter from './sections/ManageFooter';

interface AdminDashboardContentProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
}

const AdminDashboardContent: React.FC<AdminDashboardContentProps> = ({ activeSection, setActiveSection }) => {
  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <AdminOverview setActiveSection={setActiveSection} />;
      case 'homepage':
        return <ManageHomepage />;
      case 'homepage-cards':
        return <ManageHomepageCards />;
      case 'slider':
        return <ManageSlider />;
      case 'announcements':
        return <ManageAnnouncements />;
      case 'events':
        return <ManageEvents />;
      case 'members':
        return <ManageMembers />;
      case 'family-tree':
        return <ManageFamilyTree />;
      case 'contributions':
        return <ManageContributions />;
      case 'family-access':
        return <ManageFamilyAccess />;
      case 'sidebar':
        return <ManageSidebar />;
      case 'footer':
        return <ManageFooter />;
      default:
        return <AdminOverview setActiveSection={setActiveSection} />;
    }
  };

  return <div>{renderSection()}</div>;
};

export default AdminDashboardContent;
