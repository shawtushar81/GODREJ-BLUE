import React from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import PageViewTracker from './components/PageViewTracker';
import SeoHead from './components/SeoHead';
import PageShell from './components/PageShell';
import HomePage from './pages/HomePage';
import ThankYouPage from './pages/ThankYouPage';
import AdminPage from './pages/AdminPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import {
  UnitCategoryPage,
  FloorPlansPage,
  PriceAndPaymentPlanPage,
  AmenitiesPage,
  LocationPage,
  ReraPage,
  FaqPage,
  ContactPage,
} from './pages/ProjectSectionPages';
import { BlogListPage, BlogDetailPage } from './pages/BlogPages';
import { ClusterHubPage, ClusterArticlePage } from './pages/ClusterPages';

function NotFoundView() {
  return (
    <PageShell>
      {() => (
        <section className="py-5">
          <SeoHead customTitle="404 - Page Not Found | Godrej Blue" noIndex routeKey="/" />
          <div className="container py-5 text-center">
            <h1 className="display-5 fw-bold mb-3" style={{ color: '#001f4d' }}>
              404 — Page Not Found
            </h1>
            <p className="text-secondary mb-4 mx-auto" style={{ maxWidth: '540px' }}>
              The page you are looking for may have been moved or retired. Explore Godrej Blue floor plans, pricing, and verified buyer guides below.
            </p>
            <div className="d-flex justify-content-center flex-wrap gap-2">
              <Link to="/" className="btn text-white fw-semibold px-4" style={{ backgroundColor: '#002e6e' }}>
                Go to Homepage
              </Link>
              <Link to="/floor-plans" className="btn btn-outline-dark fw-semibold px-4">
                View Floor Plans
              </Link>
            </div>
          </div>
        </section>
      )}
    </PageShell>
  );
}

export default function App() {
  const navigate = useNavigate();

  return (
    <>
      <PageViewTracker />
      <Routes>
      <Route path="/" element={<HomePage onNavigate={navigate} />} />
      <Route path="/3-bhk" element={<UnitCategoryPage category="3 BHK" routeKey="/3-bhk" />} />
      <Route path="/4-bhk" element={<UnitCategoryPage category="4 BHK" routeKey="/4-bhk" />} />
      <Route path="/floor-plans" element={<FloorPlansPage />} />
      <Route path="/price-and-payment-plan" element={<PriceAndPaymentPlanPage />} />
      <Route path="/amenities" element={<AmenitiesPage />} />
      <Route path="/location" element={<LocationPage />} />
      <Route path="/rera" element={<ReraPage />} />
      <Route path="/faq" element={<FaqPage />} />
      <Route path="/blog" element={<BlogListPage />} />
      <Route path="/blog/:slug" element={<BlogDetailPage />} />
      <Route path="/godrej-blue" element={<ClusterHubPage />} />
      <Route path="/godrej-blue/:slug" element={<ClusterArticlePage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/thank-you" element={<ThankYouPage onNavigate={navigate} />} />
      <Route path="/thankyou" element={<ThankYouPage onNavigate={navigate} />} />
      <Route path="/admin" element={<AdminPage onNavigate={navigate} />} />
      <Route path="*" element={<NotFoundView />} />
      </Routes>
    </>
  );
}
