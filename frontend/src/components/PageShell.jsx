import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NavbarAndDrawer from './NavbarAndDrawer';
import LeadModal from './LeadModal';
import projectData from '../data/project.json';

export default function PageShell({ children }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('enquiry');
  const navigate = useNavigate();

  const handleOpenModal = (mode = 'enquiry') => {
    setModalMode(mode);
    setModalOpen(true);
  };

  return (
    <div className="min-vh-100 d-flex flex-column bg-white">
      <NavbarAndDrawer onOpenModal={handleOpenModal} onNavigate={(to) => navigate(to)} />
      <main className="flex-grow-1">
        {typeof children === 'function' ? children(handleOpenModal) : children}
      </main>
      <footer className="text-white py-5 pb-5 mb-4 mb-lg-0" style={{ backgroundColor: '#001538' }}>
        <div className="container">
          <div className="row g-4 align-items-center pb-4 border-bottom border-white border-opacity-25">
            <div className="col-lg-6">
              <h4 className="fw-bold mb-1">
                {projectData.project.name} — {projectData.project.location}
              </h4>
              <p className="small mb-0" style={{ color: '#bfdbfe' }}>
                {projectData.project.location} | {projectData.project.rera.registration_number}
              </p>
            </div>
            <div className="col-lg-6 d-flex flex-wrap gap-2 justify-content-lg-end">
              <button
                type="button"
                className="btn btn-light btn-sm fw-semibold"
                onClick={() => handleOpenModal('enquiry')}
              >
                Enquire Now
              </button>
              <button
                type="button"
                className="btn btn-outline-light btn-sm fw-semibold"
                onClick={() => handleOpenModal('brochure')}
              >
                Download Brochure
              </button>
              <button
                type="button"
                className="btn btn-outline-light btn-sm fw-semibold"
                onClick={() => navigate('/blog')}
              >
                Blog
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm text-white-50"
                onClick={() => navigate('/admin')}
              >
                Admin
              </button>
            </div>
          </div>

          <div className="pt-4 small" style={{ color: '#cbd5e1', lineHeight: 1.7 }}>
            <strong className="text-white">Disclaimer:</strong> Information on this site is based on the official brochure
            and the WBRERA registration, and is subject to change. Official website: godrejproperties.com.
          </div>
          <div className="pt-2 small" style={{ color: '#94a3b8', lineHeight: 1.6 }}>
            <strong className="text-white">Privacy &amp; Analytics Notice:</strong> This site logs page views
            (timestamp, URL, referrer), a salted SHA-256 hash of your IP address, and approximate city-level location
            via a local GeoLite2 database. No full IP addresses are stored permanently in analytics, and raw analytics
            data is automatically deleted after 60 days.
          </div>
        </div>
      </footer>
      <LeadModal
        isOpen={modalOpen}
        mode={modalMode}
        onClose={() => setModalOpen(false)}
        onNavigate={(to) => navigate(to)}
      />
    </div>
  );
}
