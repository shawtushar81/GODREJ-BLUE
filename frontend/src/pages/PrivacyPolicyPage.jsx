import React from 'react';
import { Link } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import PageShell from '../components/PageShell';
import projectData from '../data/project.json';

export default function PrivacyPolicyPage() {
  return (
    <PageShell>
      {() => (
        <>
          <SeoHead
            routeKey="/contact"
            customTitle="Privacy Policy | Godrej Blue New Alipore"
            customDescription="Privacy Policy and data protection notice for enquiries submitted on the Godrej Blue Kolkata advisory website."
            skipTruncate
          />
          <section className="py-5 page-hero-band border-bottom">
            <div className="container">
              <h1 className="display-6 fw-bold mb-2" style={{ color: '#001f4d' }}>
                Privacy Policy &amp; Consent Notice
              </h1>
              <p className="text-secondary mb-0">
                {projectData.project.name} • {projectData.project.rera.registration_number}
              </p>
            </div>
          </section>

          <section className="py-5">
            <div className="container" style={{ maxWidth: '820px' }}>
              <div className="article-prose">
                <h2>1. Information We Collect</h2>
                <p>
                  When you submit an enquiry or brochure request, we collect only the contact details and property preferences you provide (such as your name, mobile number, optional email address, preferred configuration, and buying timeline), along with the source article URL and consent timestamp.
                </p>

                <h2>2. How Your Information Is Used</h2>
                <p>
                  Your details are used strictly to respond to your requested property information—sharing official floor plans, pricing/cost sheets, availability, or scheduling a site visit for Godrej Blue, New Alipore. We do not use your enquiry details for unrelated marketing without your explicit consent.
                </p>

                <h2>3. Data Security &amp; Retention</h2>
                <p>
                  Enquiry records are stored securely with access restricted to authorised sales and administrative personnel. You may request correction or deletion of your enquiry details at any time via our{' '}
                  <Link to="/contact">Contact page</Link>.
                </p>
              </div>
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}
