import React from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import PageViewTracker from './components/PageViewTracker';
import HomePage from './pages/HomePage';
import ThankYouPage from './pages/ThankYouPage';
import AdminPage from './pages/AdminPage';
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
      <Route path="/thank-you" element={<ThankYouPage onNavigate={navigate} />} />
      <Route path="/thankyou" element={<ThankYouPage onNavigate={navigate} />} />
      <Route path="/admin" element={<AdminPage onNavigate={navigate} />} />
      <Route path="*" element={<HomePage onNavigate={navigate} />} />
      </Routes>
    </>
  );
}
