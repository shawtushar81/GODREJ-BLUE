import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const NAV_LINKS = [
  { label: 'Overview', href: '/' },
  { label: '3 BHK', href: '/3-bhk' },
  { label: '4 BHK', href: '/4-bhk' },
  { label: 'Floor Plans', href: '/floor-plans' },
  { label: 'Payment Plan', href: '/price-and-payment-plan' },
  { label: 'Amenities', href: '/amenities' },
  { label: 'Location', href: '/location' },
  { label: 'RERA', href: '/rera' },
  { label: 'Blog', href: '/blog' },
  { label: 'Guides', href: '/godrej-blue' },
  { label: 'FAQ', href: '/faq' },
];

export default function NavbarAndDrawer({ onOpenModal, onNavigate }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const currentPath = location?.pathname || '/';

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const handleAnchor = (e, href) => {
    setDrawerOpen(false);
    if (href.startsWith('/') && onNavigate) {
      e.preventDefault();
      onNavigate(href);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const id = href.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className="sticky-top shadow-sm"
        style={{
          backgroundColor: 'rgba(0, 26, 65, 0.96)',
          backdropFilter: 'blur(8px)',
          zIndex: 1030,
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <div className="container-fluid px-3 px-lg-4 py-2 d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn p-2 border-0 text-white d-flex align-items-center justify-content-center"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '8px' }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>

            <a
              href="/"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/');
                }
              }}
              className="d-flex align-items-center text-decoration-none"
            >
              <img
                src="/landing_page/assets/images/logo_v1.png"
                alt="Godrej Blue New Alipore"
                width="98"
                height="42"
                className="navbar-brand-logo"
                style={{ height: '42px', width: 'auto', objectFit: 'contain' }}
              />
            </a>
          </div>

          <nav className="d-none d-xl-flex align-items-center gap-1">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === '/'
                  ? currentPath === '/'
                  : currentPath === item.href || currentPath.startsWith(`${item.href}/`);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleAnchor(e, item.href)}
                  className={`nav-link-editorial text-white text-decoration-none small fw-medium px-2 py-1 ${
                    isActive ? 'is-active fw-semibold' : ''
                  }`}
                  style={{ opacity: 0.96 }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-light d-none d-md-inline-flex fw-semibold px-3"
              onClick={() => onOpenModal('brochure')}
            >
              Download Brochure
            </button>
            <button
              type="button"
              className="btn btn-sm fw-semibold px-2 px-sm-3 text-white text-nowrap"
              style={{ backgroundColor: '#7a1c38', borderColor: '#7a1c38' }}
              onClick={() => onOpenModal('enquiry')}
            >
              Enquire Now
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Drawer */}
      {drawerOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1060 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <aside
            className="h-100 bg-white d-flex flex-column shadow-lg"
            style={{ width: '300px', maxWidth: '85vw', overflowY: 'auto' }}
          >
            <div
              className="d-flex align-items-center justify-content-between p-3 text-white"
              style={{ backgroundColor: '#001f4d' }}
            >
              <span className="fw-bold">GODREJ BLUE</span>
              <button
                type="button"
                className="btn p-1 border-0 text-white"
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="p-3 d-flex flex-column gap-1 flex-grow-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleAnchor(e, item.href)}
                  className="text-dark text-decoration-none py-2 px-3 rounded fw-medium"
                  style={{ borderBottom: '1px solid #f1f5f9' }}
                >
                  {item.label}
                </a>
              ))}

              <div className="mt-4 d-grid gap-2">
                <button
                  type="button"
                  className="btn text-white fw-semibold"
                  style={{ backgroundColor: '#002e6e' }}
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenModal('enquiry');
                  }}
                >
                  Enquire Now
                </button>
                <button
                  type="button"
                  className="btn btn-outline-primary fw-semibold"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenModal('brochure');
                  }}
                >
                  Download Brochure
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Floating Right Vertical Action Tabs (Desktop) */}
      <div
        className="d-none d-lg-flex flex-column gap-2 position-fixed end-0"
        style={{ top: '35%', zIndex: 1020 }}
      >
        <button
          type="button"
          className="btn text-white fw-semibold shadow"
          style={{
            backgroundColor: '#1e293b',
            writingMode: 'vertical-rl',
            padding: '14px 10px',
            borderRadius: '8px 0 0 8px',
            fontSize: '13px',
            letterSpacing: '0.5px',
          }}
          onClick={() => onOpenModal('brochure')}
        >
          Download Brochure
        </button>
        <button
          type="button"
          className="btn text-white fw-semibold shadow"
          style={{
            backgroundColor: '#7a1c38',
            writingMode: 'vertical-rl',
            padding: '14px 10px',
            borderRadius: '8px 0 0 8px',
            fontSize: '13px',
            letterSpacing: '0.5px',
          }}
          onClick={() => onOpenModal('enquiry')}
        >
          ENQUIRE NOW
        </button>
      </div>

      {/* Sticky Mobile Bottom CTA Bar */}
      <div
        className="d-lg-none fixed-bottom bg-white border-top shadow-lg p-2 d-flex gap-2"
        style={{ zIndex: 1025, paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <button
          type="button"
          className="btn btn-outline-dark flex-fill fw-semibold btn-sm py-2"
          onClick={() => (onNavigate ? onNavigate('/floor-plans') : (window.location.href = '/floor-plans'))}
        >
          Get Floor Plan
        </button>
        <button
          type="button"
          className="btn text-white flex-fill fw-semibold btn-sm py-2"
          style={{ backgroundColor: '#7a1c38' }}
          onClick={() => onOpenModal('enquiry')}
        >
          Enquire Now
        </button>
      </div>
    </>
  );
}
