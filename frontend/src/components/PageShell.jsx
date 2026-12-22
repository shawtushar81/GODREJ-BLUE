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
      <footer className="text-white py-5 pb-5 mb-4 mb-lg-0" style={{ backgroundColor: '#040f24' }}>
        <div className="container">
          <div className="row g-4 align-items-center pb-4 border-bottom border-white border-opacity-25">
            <div className="col-lg-6">
              <p className="h5 fw-bold mb-1 text-white">
                {projectData.project.name} — {projectData.project.location}
              </p>
              <p className="small mb-0" style={{ color: '#dbeafe' }}>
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
                className="btn btn-outline-light btn-sm fw-semibold"
                onClick={() => navigate('/godrej-blue')}
              >
                Guides
              </button>
            </div>
          </div>

          <div className="pt-4 small" style={{ color: '#e2e8f0', lineHeight: 1.7 }}>
            <strong className="text-white">Disclaimer:</strong> Information on this site is based on the official brochure
            and the WBRERA registration, and is subject to change. Official website: godrejproperties.com.{' '}
            <a href="/privacy-policy" onClick={(e) => { e.preventDefault(); navigate('/privacy-policy'); }} className="text-white text-decoration-underline ms-1">
              Privacy Policy
            </a>
          </div>
          <div className="pt-2 small" style={{ color: '#cbd5e1', lineHeight: 1.6 }}>
            <strong className="text-white">Tracking Notice:</strong> This website logs basic page-view analytics
            (IST timestamp, page URL, referrer, IP address, and browser user agent) to monitor site traffic and
            security. Known bots are excluded, and raw visitor logs are automatically deleted after 60 days.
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
