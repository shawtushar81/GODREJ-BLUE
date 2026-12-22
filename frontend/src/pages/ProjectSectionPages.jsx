import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SeoHead from '../components/SeoHead';
import PageShell from '../components/PageShell';
import projectData from '../data/project.json';

function formatRange(val) {
  if (val && typeof val === 'object') {
    return `${val.min} – ${val.max}`;
  }
  return String(val ?? '');
}

function UnitCard({ unit, onOpenModal }) {
  return (
    <div className="col-md-6 col-lg-4">
      <div className="card h-100 border-0 shadow-sm rounded-4 p-4">
        <span className="badge bg-primary-subtle text-primary align-self-start mb-2">
          {unit.category} • Brochure p. {unit.source_page}
        </span>
        <h2 className="h4 fw-bold mb-3" style={{ color: '#001f4d' }}>
          {unit.typology}
        </h2>
        <ul className="list-unstyled small text-secondary d-flex flex-column gap-2 mb-3">
          <li>
            <strong>RERA Net Carpet Area:</strong> {unit.rera_net_carpet_area_sqft} sq ft
          </li>
          <li>
            <strong>Total RERA Area:</strong> {formatRange(unit.total_rera_area_sqft)} sq ft
          </li>
          <li>
            <strong>Super Built-Up Area:</strong> {formatRange(unit.super_built_up_area_sqft)} sq ft
          </li>
          <li>
            <strong>Price:</strong> To be confirmed by Godrej Properties
          </li>
        </ul>
        {unit.notes && (
          <p className="small text-muted border-top pt-2 mb-3">{unit.notes}</p>
        )}
        <button
          type="button"
          className="btn btn-sm text-white fw-semibold mt-auto"
          style={{ backgroundColor: '#002e6e' }}
          onClick={() => onOpenModal('enquiry')}
        >
          Enquire for {unit.typology}
        </button>
      </div>
    </div>
  );
}

export function UnitCategoryPage({ category, routeKey }) {
  const units = projectData.units.filter((u) => u.category === category);
  return (
    <PageShell>
      {(onOpenModal) => (
        <>
          <SeoHead routeKey={routeKey} />
          <section className="py-5 page-hero-band border-bottom">
            <div className="container">
              <h1 className="display-6 fw-bold mb-2" style={{ color: '#001f4d' }}>
                {projectData.project.name} {category} Residences — {projectData.project.location}
              </h1>
              <p className="text-secondary mb-0">
                WBRERA Registration: {projectData.project.rera.registration_number} | Developer:{' '}
                {projectData.project.developer}
              </p>
            </div>
          </section>
          <section className="py-5">
            <div className="container">
              <div className="row g-4">
                {units.map((unit) => (
                  <UnitCard key={unit.typology} unit={unit} onOpenModal={onOpenModal} />
                ))}
              </div>
              <div className="mt-4 d-flex gap-3 flex-wrap">
                <Link to="/floor-plans" className="btn btn-outline-primary btn-sm">
                  View All Floor Plans
                </Link>
                <Link to="/price-and-payment-plan" className="btn btn-outline-dark btn-sm">
                  View 16-Milestone Payment Plan
                </Link>
              </div>
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}

export function FloorPlansPage() {
  return (
    <PageShell>
      {(onOpenModal) => (
        <>
          <SeoHead routeKey="/floor-plans" />
          <section className="py-5 page-hero-band border-bottom">
            <div className="container">
              <h1 className="display-6 fw-bold mb-2" style={{ color: '#001f4d' }}>
                Floor Plans &amp; Unit Sizes — {projectData.project.name}
              </h1>
              <p className="text-secondary mb-0">
                All 3 BHK and 4 BHK configurations from the official brochure (pages 29–33).
              </p>
            </div>
          </section>
          <section className="py-5">
            <div className="container">
              <div className="row g-4">
                {projectData.units.map((unit) => (
                  <UnitCard key={unit.typology} unit={unit} onOpenModal={onOpenModal} />
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}

function EmiAndStampDutyCalculator({ onOpenModal }) {
  const [priceCr, setPriceCr] = useState(2.6);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);

  const totalPrice = priceCr * 10000000;
  const loanAmount = totalPrice * (1 - downPct / 100);
  const r = rate / 12 / 100;
  const n = years * 12;
  const emi = r > 0 ? Math.round((loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)) : 0;
  // Indicative West Bengal municipal urban stamp duty (7% above ₹1 Cr) + 1% registration + 5% GST (under-construction)
  const stampAndReg = Math.round(totalPrice * 0.08);
  const approxGst = Math.round(totalPrice * 0.05);

  const fmtINR = (num) => `₹${Math.round(num).toLocaleString('en-IN')}`;

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 mb-5 bg-light">
      <h2 className="h4 fw-bold mb-1" style={{ color: '#001f4d' }}>
        EMI &amp; Kolkata Total Cost Estimator
      </h2>
      <p className="small text-secondary mb-4">
        Indicative estimate including 5% under-construction GST and ~8% West Bengal stamp duty &amp; registration. Confirm final cost sheet with sales.
      </p>
      <div className="row g-3">
        <div className="col-md-3">
          <label className="form-label small fw-semibold">Unit Budget: ₹{priceCr.toFixed(2)} Cr</label>
          <input type="range" className="form-range" min="2.2" max="5.0" step="0.05" value={priceCr} onChange={(e) => setPriceCr(Number(e.target.value))} />
        </div>
        <div className="col-md-3">
          <label className="form-label small fw-semibold">Down Payment: {downPct}%</label>
          <input type="range" className="form-range" min="10" max="50" step="5" value={downPct} onChange={(e) => setDownPct(Number(e.target.value))} />
        </div>
        <div className="col-md-3">
          <label className="form-label small fw-semibold">Interest Rate: {rate.toFixed(2)}%</label>
          <input type="range" className="form-range" min="7.5" max="10.5" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} />
        </div>
        <div className="col-md-3">
          <label className="form-label small fw-semibold">Tenure: {years} Years</label>
          <input type="range" className="form-range" min="10" max="30" step="1" value={years} onChange={(e) => setYears(Number(e.target.value))} />
        </div>
      </div>

      <div className="row g-3 mt-2">
        <div className="col-md-4">
          <div className="p-3 bg-white rounded-3 border h-100">
            <div className="small text-muted">Estimated Monthly EMI</div>
            <div className="h4 fw-bold mb-0" style={{ color: '#7a1c38' }}>{fmtINR(emi)}/mo</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="p-3 bg-white rounded-3 border h-100">
            <div className="small text-muted">Est. WB Stamp Duty + Reg (~8%)</div>
            <div className="h5 fw-bold mb-0" style={{ color: '#001f4d' }}>{fmtINR(stampAndReg)}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="p-3 bg-white rounded-3 border h-100">
            <div className="small text-muted">Est. GST (5%)</div>
            <div className="h5 fw-bold mb-0" style={{ color: '#001f4d' }}>{fmtINR(approxGst)}</div>
          </div>
        </div>
      </div>
      <div className="mt-3">
        <button type="button" className="btn btn-sm text-white fw-semibold px-4" style={{ backgroundColor: '#002e6e' }} onClick={() => onOpenModal('enquiry')}>
          Get Exact Tower-Wise Cost Sheet
        </button>
      </div>
    </div>
  );
}

export function PriceAndPaymentPlanPage() {
  return (
    <PageShell>
      {(onOpenModal) => (
        <>
          <SeoHead routeKey="/price-and-payment-plan" />
          <section className="py-5 page-hero-band border-bottom">
            <div className="container">
              <h1 className="display-6 fw-bold mb-2" style={{ color: '#001f4d' }}>
                Price &amp; 16-Milestone Payment Plan — {projectData.project.name}
              </h1>
              <p className="text-secondary mb-0">
                Unit Pricing: <strong>To be confirmed by Godrej Properties</strong> | Possession Date:{' '}
                <strong>To be confirmed by Godrej Properties</strong>
              </p>
            </div>
          </section>
          <section className="py-5">
            <div className="container">
              <EmiAndStampDutyCalculator onOpenModal={onOpenModal} />
              <h2 className="h4 fw-bold mb-3" style={{ color: '#001f4d' }}>
                Construction-Linked Payment Schedule (Brochure Page {projectData.payment_plan.source_page})
              </h2>
              <div className="table-responsive shadow-sm rounded-3 border">
                <table className="table table-striped mb-0">
                  <thead className="table-dark">
                    <tr>
                      <th>#</th>
                      <th>Milestone</th>
                      <th className="text-end">Due %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projectData.payment_plan.milestones.map((m) => (
                      <tr key={m.step}>
                        <td>{m.step}</td>
                        <td>{m.milestone}</td>
                        <td className="text-end fw-semibold">{m.due_percent.toFixed(2)}%</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="table-light fw-bold">
                    <tr>
                      <td colSpan="2">Total</td>
                      <td className="text-end">{projectData.payment_plan.total_percent.toFixed(2)}%</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="mt-4">
                <button
                  type="button"
                  className="btn text-white fw-semibold"
                  style={{ backgroundColor: '#7a1c38' }}
                  onClick={() => onOpenModal('enquiry')}
                >
                  Request Confirmed Price List from Sales Team
                </button>
              </div>
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}

export function AmenitiesPage() {
  const { amenities, project } = projectData;
  const groups = [
    { title: `${amenities.clubhouse.name} (${amenities.clubhouse.area_sqft.toLocaleString()} sq ft)`, items: amenities.clubhouse.items },
    { title: 'Pondside Amenities', items: amenities.pondside.items },
    { title: 'Swimming Pool Zone', items: amenities.swimming_pool.items },
    { title: 'Play Area & Sports', items: amenities.play_area.items },
    { title: 'Sitting & Social Spaces', items: amenities.sitting_and_social.items },
  ];

  return (
    <PageShell>
      {() => (
        <>
          <SeoHead routeKey="/amenities" />
          <section className="py-5 page-hero-band border-bottom">
            <div className="container">
              <h1 className="display-6 fw-bold mb-2" style={{ color: '#001f4d' }}>
                Amenities at {project.name} — {project.facts.pond_area_acres.label} &amp; {project.facts.clubhouse_area.label}
              </h1>
              <p className="text-secondary mb-0">
                {project.facts.towers.value} towers, {project.facts.podium_amenities_area.value} of podium amenities (Brochure pp. 16–27).
              </p>
            </div>
          </section>
          <section className="py-5">
            <div className="container">
              <div className="row g-4">
                {groups.map((g) => (
                  <div className="col-md-6" key={g.title}>
                    <div className="card h-100 border-0 shadow-sm rounded-4 p-4">
                      <h2 className="h5 fw-bold mb-3" style={{ color: '#002e6e' }}>
                        {g.title}
                      </h2>
                      <ul className="list-unstyled small text-secondary mb-0 d-flex flex-column gap-2">
                        {g.items.map((item) => (
                          <li key={item.name}>
                            • {item.name} <span className="text-muted">(p. {item.source_page})</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}

export function LocationPage() {
  const { distances, project } = projectData;
  return (
    <PageShell>
      {() => (
        <>
          <SeoHead routeKey="/location" />
          <section className="py-5 page-hero-band border-bottom">
            <div className="container">
              <h1 className="display-6 fw-bold mb-2" style={{ color: '#001f4d' }}>
                Location &amp; Connectivity — {project.name}, {project.location}
              </h1>
              <p className="text-secondary mb-0">
                {distances.disclaimer} (Brochure page {distances.source_page})
              </p>
            </div>
          </section>
          <section className="py-5">
            <div className="container">
              <div className="row g-3">
                {distances.items.map((item) => (
                  <div className="col-md-6 col-lg-4" key={item.landmark}>
                    <div className="p-3 border rounded-3 bg-white shadow-sm d-flex justify-content-between align-items-center">
                      <div>
                        <div className="fw-semibold text-dark">{item.landmark}</div>
                        <div className="small text-muted">{item.category}</div>
                      </div>
                      <span className="badge bg-primary-subtle text-primary">{item.distance_km} km</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}

export function ReraPage() {
  const { project, specifications } = projectData;
  return (
    <PageShell>
      {() => (
        <>
          <SeoHead routeKey="/rera" />
          <section className="py-5 page-hero-band border-bottom">
            <div className="container">
              <h1 className="display-6 fw-bold mb-2" style={{ color: '#001f4d' }}>
                WBRERA Registration &amp; Specifications — {project.name}
              </h1>
              <p className="text-secondary mb-0">
                Registration No.: <strong>{project.rera.registration_number}</strong> | Official Portal:{' '}
                <a href={project.rera.portal_url} target="_blank" rel="noreferrer">
                  {project.rera.portal_url}
                </a>
              </p>
            </div>
          </section>
          <section className="py-5">
            <div className="container">
              <h2 className="h4 fw-bold mb-3" style={{ color: '#001f4d' }}>
                Brochure Specifications (Page {specifications.source_page})
              </h2>
              <div className="row g-3">
                <div className="col-md-6">
                  <div className="p-3 border rounded-3 bg-light h-100">
                    <strong>Structure:</strong> {specifications.structure.detail}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 border rounded-3 bg-light h-100">
                    <strong>Windows:</strong> {specifications.windows.all_windows}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 border rounded-3 bg-light h-100">
                    <strong>Flooring (Living/Dining &amp; Other Bedrooms):</strong> {specifications.flooring.living_dining};{' '}
                    <strong>Master Bedroom:</strong> {specifications.flooring.master_bedroom}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 border rounded-3 bg-light h-100">
                    <strong>MEP:</strong> AC Points ({specifications.mep.ac_points_provision}), {specifications.mep.lift},{' '}
                    {specifications.mep.video_door_phone}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState(0);
  const faqs = [
    {
      q: `Where is ${projectData.project.name} located?`,
      a: `${projectData.project.name} is located at ${projectData.project.location}.`,
    },
    {
      q: 'What is the WBRERA registration number?',
      a: `${projectData.project.rera.registration_number}, verifiable on ${projectData.project.rera.portal_url}.`,
    },
    {
      q: 'What unit configurations are listed in the brochure?',
      a: projectData.units
        .map(
          (u) =>
            `${u.typology} (RERA Net Carpet: ${u.rera_net_carpet_area_sqft} sq ft, SBUA: ${formatRange(
              u.super_built_up_area_sqft
            )} sq ft)`
        )
        .join('; '),
    },
    {
      q: 'What is the pricing and possession date?',
      a: 'Both pricing and possession date are to be confirmed by Godrej Properties.',
    },
    {
      q: 'How many milestones are in the brochure payment plan?',
      a: `The brochure (page ${projectData.payment_plan.source_page}) outlines ${projectData.payment_plan.milestones.length} construction-linked milestones totalling ${projectData.payment_plan.total_percent}%.`,
    },
  ];

  return (
    <PageShell>
      {() => (
        <>
          <SeoHead routeKey="/faq" />
          <section className="py-5 page-hero-band border-bottom">
            <div className="container">
              <h1 className="display-6 fw-bold mb-2" style={{ color: '#001f4d' }}>
                Frequently Asked Questions — {projectData.project.name}
              </h1>
              <p className="text-secondary mb-0">
                Facts sourced from the project brochure and {projectData.project.rera.registration_number}.
              </p>
            </div>
          </section>
          <section className="py-5">
            <div className="container" style={{ maxWidth: '860px' }}>
              {faqs.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div className="card border-0 shadow-sm rounded-3 mb-2 overflow-hidden" key={item.q}>
                    <button
                      type="button"
                      className="btn text-start w-100 p-3 d-flex justify-content-between align-items-center fw-semibold bg-white text-dark"
                      onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <span className="ms-2 fs-5">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && (
                      <div className="px-3 pb-3 pt-1 text-secondary small bg-white border-top">{item.a}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}

export function ContactPage() {
  return (
    <PageShell>
      {(onOpenModal) => (
        <>
          <SeoHead routeKey="/contact" />
          <section className="py-5 page-hero-band border-bottom">
            <div className="container">
              <h1 className="display-6 fw-bold mb-2" style={{ color: '#001f4d' }}>
                Contact Sales Team — {projectData.project.name}
              </h1>
              <p className="text-secondary mb-0">
                {projectData.project.location} | {projectData.project.rera.registration_number}
              </p>
            </div>
          </section>
          <section className="py-5">
            <div className="container" style={{ maxWidth: '720px' }}>
              <div className="card border-0 shadow-sm rounded-4 p-4">
                <h2 className="h4 fw-bold mb-3" style={{ color: '#001f4d' }}>
                  Request Information or Schedule a Site Visit
                </h2>
                <p className="text-secondary mb-4">
                  Submit an enquiry to connect with the Godrej Properties sales team for floor plans,
                  pricing updates, and site visit scheduling.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn text-white fw-semibold px-4"
                    style={{ backgroundColor: '#7a1c38' }}
                    onClick={() => onOpenModal('enquiry')}
                  >
                    Enquire Now
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-primary fw-semibold px-4"
                    onClick={() => onOpenModal('brochure')}
                  >
                    Request Brochure
                  </button>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}
