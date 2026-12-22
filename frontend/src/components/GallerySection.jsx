import React, { useState, useEffect } from 'react';

const GALLERY_ITEMS = [
  { type: 'video', title: 'Project Walkthrough Film', thumb: '/landing_page/assets/img/gallery/yt-video.jpg', src: '/assets/blue_image/godrej-blue-banner02.webp' },
  { type: 'image', title: 'Grand Arrival & Facade', src: '/assets/blue_image/godrej-blue-banner02.webp' },
  { type: 'image', title: 'Pondside Promenade', src: '/assets/blue_image/godrej-blue-banner03.webp' },
  { type: 'image', title: 'Luxury Living Room', src: '/assets/blue_image/godrej-blue-banner04.webp' },
  { type: 'image', title: 'Clubhouse & Pool Deck', src: '/assets/blue_image/godrej-blue-banner05.webp' },
  { type: 'image', title: 'Podium Landscape', src: '/assets/blue_image/godrej-blue-banner06.webp' },
  { type: 'image', title: 'Evening Tower Illumination', src: '/assets/blue_image/godrej-blue-banner07.webp' },
  { type: 'image', title: 'New Alipore Residence View 1', src: '/assets/blue_image/godrej-blue-new-alipore-gallery1.webp' },
  { type: 'image', title: 'New Alipore Residence View 2', src: '/assets/blue_image/godrej-blue-new-alipore-gallery2.webp' },
  { type: 'image', title: 'New Alipore Residence View 3', src: '/assets/blue_image/godrej-blue-new-alipore-gallery3.webp' },
  { type: 'image', title: 'New Alipore Residence View 4', src: '/assets/blue_image/godrej-blue-new-alipore-gallery4.webp' },
  { type: 'image', title: 'New Alipore Residence View 5', src: '/assets/blue_image/godrej-blue-new-alipore-gallery5.webp' },
  { type: 'image', title: 'New Alipore Residence View 6', src: '/assets/blue_image/godrej-blue-new-alipore-gallery6.webp' },
  { type: 'image', title: 'New Alipore Residence View 7', src: '/assets/blue_image/godrej-blue-new-alipore-gallery7.webp' },
];

export default function GallerySection() {
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') setActiveIndex((prev) => (prev + 1) % GALLERY_ITEMS.length);
      if (e.key === 'ArrowLeft') setActiveIndex((prev) => (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex]);

  return (
    <section id="gallery" className="py-5" style={{ backgroundColor: '#f8fafc' }}>
      <div className="container py-lg-4">
        <div className="text-center mb-4">
          <span className="chapter-eyebrow">Chapter 05 • Visual Immersion</span>
          <h2 className="font-editorial display-6 fw-bold mt-2" style={{ color: '#061838' }}>
            Project Gallery &amp; Walkthrough
          </h2>
          <p className="text-secondary small mb-0">Click any visual to open full-screen gallery view.</p>
        </div>

        <div className="row g-3">
          {GALLERY_ITEMS.map((item, idx) => (
            <div className="col-6 col-md-4 col-lg-3" key={item.title + idx}>
              <div
                className="gallery-tile position-relative rounded-3 overflow-hidden shadow-sm bg-dark"
                style={{ cursor: 'pointer' }}
                onClick={() => setActiveIndex(idx)}
              >
                <img
                  src={item.thumb || item.src}
                  alt={item.title}
                  className="w-100 h-100"
                  width="400"
                  height="260"
                  style={{ objectFit: 'cover', transition: 'transform 0.3s ease' }}
                  loading="lazy"
                  decoding="async"
                />
                <div
                  className="position-absolute bottom-0 start-0 end-0 p-2 text-white small fw-semibold"
                  style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.8))' }}
                >
                  {item.type === 'video' ? '▶ ' : ''}
                  {item.title}
                </div>
              </div>
            </div>
          ))}
        </div>

        {activeIndex !== null && (
          <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
            style={{ backgroundColor: 'rgba(0,0,0,0.88)', zIndex: 1070 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveIndex(null);
            }}
          >
            <div className="position-relative" style={{ maxWidth: '900px', width: '100%' }}>
              <button
                type="button"
                className="btn btn-light btn-sm position-absolute top-0 end-0 m-2 fw-bold"
                onClick={() => setActiveIndex(null)}
              >
                Close ✕
              </button>
              <img
                src={GALLERY_ITEMS[activeIndex].src}
                alt={GALLERY_ITEMS[activeIndex].title}
                className="img-fluid rounded-3 w-100"
                style={{ maxHeight: '80vh', objectFit: 'contain' }}
              />
              <div className="d-flex justify-content-between align-items-center text-white mt-2">
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  onClick={() => setActiveIndex((activeIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)}
                >
                  ← Prev
                </button>
                <span className="small fw-semibold">
                  {GALLERY_ITEMS[activeIndex].title} ({activeIndex + 1} / {GALLERY_ITEMS.length})
                </span>
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  onClick={() => setActiveIndex((activeIndex + 1) % GALLERY_ITEMS.length)}
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
