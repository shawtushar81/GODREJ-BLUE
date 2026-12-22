import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import NavbarAndDrawer from '../components/NavbarAndDrawer';
import HeroAndOverview from '../components/HeroAndOverview';
import AmenitiesAndFloorPlans from '../components/AmenitiesAndFloorPlans';
import MasterPlanSvg from '../components/MasterPlanSvg';
import GallerySection from '../components/GallerySection';
import LocationAndCommute from '../components/LocationAndCommute';
import ReraVaultAndTimeline from '../components/ReraVaultAndTimeline';
import GuidesSection from '../components/GuidesSection';
import BlogsSection from '../components/BlogsSection';
import FaqAndFooter from '../components/FaqAndFooter';
import LeadModal from '../components/LeadModal';

export default function HomePage({ onNavigate }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('enquiry');
  const navigate = useNavigate();
  const handleNav = onNavigate || navigate;

  const handleOpenModal = (mode = 'enquiry') => {
    setModalMode(mode);
    setModalOpen(true);
  };

  return (
    <div className="min-vh-100 d-flex flex-column bg-white">
      <SeoHead routeKey="/" />
      <NavbarAndDrawer onOpenModal={handleOpenModal} onNavigate={handleNav} />
      <main className="flex-grow-1">
        <HeroAndOverview onOpenModal={handleOpenModal} />
        <AmenitiesAndFloorPlans onOpenModal={handleOpenModal} />
        <MasterPlanSvg onOpenModal={handleOpenModal} />
        <GallerySection />
        <LocationAndCommute />
        <ReraVaultAndTimeline onOpenModal={handleOpenModal} />
        <GuidesSection />
        <BlogsSection />
      </main>
      <FaqAndFooter onOpenModal={handleOpenModal} onNavigate={handleNav} />
      <LeadModal
        isOpen={modalOpen}
        mode={modalMode}
        onClose={() => setModalOpen(false)}
        onNavigate={handleNav}
      />
    </div>
  );
}
