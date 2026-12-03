import React, { useState, useEffect } from 'react';
import NavbarAndDrawer from '../components/NavbarAndDrawer';
import HeroAndOverview from '../components/HeroAndOverview';
import AmenitiesAndFloorPlans from '../components/AmenitiesAndFloorPlans';
import CostEstimator from '../components/CostEstimator';
import MasterPlanSvg from '../components/MasterPlanSvg';
import GallerySection from '../components/GallerySection';
import LocationAndCommute from '../components/LocationAndCommute';
import ReraVaultAndTimeline from '../components/ReraVaultAndTimeline';
import BlogsSection from '../components/BlogsSection';
import FaqAndFooter from '../components/FaqAndFooter';
import LeadModal from '../components/LeadModal';

const ROUTE_SECTION_MAP = {
  '/price': 'cost-estimator',
  '/floor-plans': 'floor-plans',
  '/location': 'location',
  '/amenities': 'amenities',
  '/construction-updates': 'construction-status',
  '/blogs': 'blogs',
};

export default function HomePage({ pathname, onNavigate }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('enquiry');

  const handleOpenModal = (mode = 'enquiry') => {
    setModalMode(mode);
    setModalOpen(true);
  };

  useEffect(() => {
    const targetId = ROUTE_SECTION_MAP[pathname];
    if (targetId) {
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  return (
    <div className="min-vh-100 d-flex flex-column bg-white">
      <NavbarAndDrawer onOpenModal={handleOpenModal} onNavigate={onNavigate} />
      <main className="flex-grow-1">
        <HeroAndOverview onOpenModal={handleOpenModal} />
        <AmenitiesAndFloorPlans onOpenModal={handleOpenModal} />
        <CostEstimator onOpenModal={handleOpenModal} />
        <MasterPlanSvg onOpenModal={handleOpenModal} />
        <GallerySection />
        <LocationAndCommute />
        <ReraVaultAndTimeline onOpenModal={handleOpenModal} />
        <BlogsSection />
      </main>
      <FaqAndFooter onOpenModal={handleOpenModal} onNavigate={onNavigate} />
      <LeadModal
        isOpen={modalOpen}
        mode={modalMode}
        onClose={() => setModalOpen(false)}
        onNavigate={onNavigate}
      />
    </div>
  );
}
