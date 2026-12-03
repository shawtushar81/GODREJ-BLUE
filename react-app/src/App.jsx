import React, { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import HeroAndOverview from "./components/HeroAndOverview";
import FloorPlansAndPricing from "./components/FloorPlansAndPricing";
import GalleryAndLocation from "./components/GalleryAndLocation";
import BlogsAndFaq from "./components/BlogsAndFaq";
import EnquiryModal from "./components/EnquiryModal";
import ThankYouPage from "./pages/ThankYouPage";
import AdminPage from "./pages/AdminPage";

function LandingPage({ sectionTarget }) {
  const [modalMode, setModalMode] = useState(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (sectionTarget) {
      const el = document.getElementById(sectionTarget);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [sectionTarget, pathname]);

  return (
    <>
      <Navbar onOpenModal={setModalMode} />
      <main>
        <HeroAndOverview onOpenModal={setModalMode} />
        <FloorPlansAndPricing onOpenModal={setModalMode} />
        <GalleryAndLocation onOpenModal={setModalMode} />
        <BlogsAndFaq onOpenModal={setModalMode} />
      </main>
      <EnquiryModal mode={modalMode} onClose={() => setModalMode(null)} />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/price" element={<LandingPage sectionTarget="cost-estimator" />} />
        <Route path="/floor-plans" element={<LandingPage sectionTarget="floorplans" />} />
        <Route path="/location" element={<LandingPage sectionTarget="location" />} />
        <Route path="/amenities" element={<LandingPage sectionTarget="highlights" />} />
        <Route path="/construction-updates" element={<LandingPage sectionTarget="construction-status" />} />
        <Route path="/blogs" element={<LandingPage sectionTarget="blogs" />} />
        <Route path="/thankyou" element={<ThankYouPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </BrowserRouter>
  );
}
