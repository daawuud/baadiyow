import { type ReactNode, useState } from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import HeroSlider from './components/HeroSlider';
import MainContent from './components/MainContent';
import Sidebar from './components/Sidebar';
import CTA from './components/CTA';
import Footer from './components/Footer';
import PrivateFamilyRoute from './components/PrivateFamilyRoute';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import FamilyLogin from './pages/FamilyLogin';
import JoinFamily from './pages/JoinFamily';
import FamilyProfile from './pages/FamilyProfile';
import AboutFamily from './pages/AboutFamily';
import FamilyTreePage from './pages/FamilyTreePage';
import MembersPage from './pages/MembersPage';
import NewsPage from './pages/NewsPage';
import EventsPage from './pages/EventsPage';
import ContributionsPage from './pages/ContributionsPage';
import ContactPage from './pages/ContactPage';

function PublicLayout({ children }: { children: ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f6f1e8] text-slate-900">
      <Header />
      <Navigation isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      {children}
      <CTA />
      <Footer />
    </div>
  );
}

function HomePage() {
  return (
    <PublicLayout>
      <Hero />
      <HeroSlider />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          <MainContent />
          <Sidebar />
        </div>
      </div>
    </PublicLayout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about-family" element={<PublicLayout><AboutFamily /></PublicLayout>} />
        <Route path="/family-tree" element={<PublicLayout><PrivateFamilyRoute><FamilyTreePage /></PrivateFamilyRoute></PublicLayout>} />
        <Route path="/members" element={<PublicLayout><PrivateFamilyRoute><MembersPage /></PrivateFamilyRoute></PublicLayout>} />
        <Route path="/news" element={<PublicLayout><NewsPage /></PublicLayout>} />
        <Route path="/events" element={<PublicLayout><EventsPage /></PublicLayout>} />
        <Route path="/contributions" element={<PublicLayout><PrivateFamilyRoute><ContributionsPage /></PrivateFamilyRoute></PublicLayout>} />
        <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
        <Route path="/family-login" element={<PublicLayout><FamilyLogin /></PublicLayout>} />
        <Route path="/join-family" element={<PublicLayout><JoinFamily /></PublicLayout>} />
        <Route path="/family-profile" element={<PublicLayout><PrivateFamilyRoute><FamilyProfile /></PrivateFamilyRoute></PublicLayout>} />
        <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
