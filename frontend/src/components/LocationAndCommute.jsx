import React, { useState } from 'react';

const LOCATION_GROUPS = [
  {
    title: 'Hospitals',
    items: [
      { name: 'BP Poddar Hospital', time: '5 Mins' },
      { name: 'CMRI Hospital', time: '12 Mins' },
      { name: 'Woodlands Multispeciality', time: '14 Mins' },
      { name: 'RSV Hospital', time: '8 Mins' },
    ],
  },
  {
    title: 'Connectivity',
    items: [
      { name: 'Rabindra Sarobar Metro', time: '7 Mins' },
      { name: 'Tollygunge Metro & Tram', time: '6 Mins' },
      { name: 'New Alipore Station', time: '5 Mins' },
      { name: 'Majerhat Metro / Flyover', time: '10 Mins' },
    ],
  },
  {
    title: 'Schools & Institutions',
    items: [
      { name: 'Lakshmipat Singhania Academy', time: '10 Mins' },
      { name: 'Sri Sri Academy', time: '11 Mins' },
      { name: 'South City International', time: '12 Mins' },
      { name: 'Calcutta International School', time: '15 Mins' },
    ],
  },
  {
    title: 'Malls & Leisure',
    items: [
      { name: 'South City Mall', time: '10 Mins' },
      { name: 'Tollygunge Club', time: '6 Mins' },
      { name: 'Royal Calcutta Golf Club', time: '8 Mins' },
      { name: 'Quest Mall', time: '22 Mins' },
    ],
  },
];

const COMMUTE_MODES = {
  car: [
    { dest: 'South City Mall', duration: '10 mins', dist: '3.2 km' },
    { dest: 'Park Street / Esplanade', duration: '24 mins', dist: '9.1 km' },
    { dest: 'Sector V / Salt Lake', duration: '38 mins', dist: '16.5 km' },
    { dest: 'Netaji Subhas Airport', duration: '52 mins', dist: '24.8 km' },
  ],
  metro: [
    { dest: 'Rabindra Sarobar Metro', duration: '7 mins', dist: '2.1 km' },
    { dest: 'Park Street Metro', duration: '18 mins', dist: 'Direct Blue Line' },
    { dest: 'Esplanade Hub', duration: '21 mins', dist: 'Direct Blue Line' },
    { dest: 'Howrah / Sealdah Rail', duration: '28 mins', dist: 'Metro Interchange' },
  ],
};

export default function LocationAndCommute() {
  const [commuteMode, setCommuteMode] = useState('car');

  return (
    <section id="location" className="py-5 bg-white">
      <div className="container py-lg-4">
        <div className="text-center mb-5">
          <span className="chapter-eyebrow">Chapter 06 • B.L. Saha Road, New Alipore</span>
          <h2 className="font-editorial display-6 fw-bold mt-2" style={{ color: '#061838' }}>
            Connected to Everything That Matters in South Kolkata
          </h2>
          <p className="text-secondary small mx-auto mb-0" style={{ maxWidth: '620px' }}>
            Minutes from Rabindra Sarobar &amp; Tollygunge Metro, Tollygunge Club, top hospitals, and South Kolkata&apos;s finest schools.
          </p>
        </div>

        <div className="row g-4 mb-5">
          {LOCATION_GROUPS.map((group) => (
            <div className="col-md-6 col-lg-3" key={group.title}>
              <div className="card card-interactive h-100 border-0 shadow-sm rounded-4 p-4" style={{ backgroundColor: '#f8fafc' }}>
                <h3 className="h5 fw-bold mb-3" style={{ color: '#002e6e' }}>
                  {group.title}
                </h3>
                <ul className="list-unstyled mb-0 d-flex flex-column gap-2 small">
                  {group.items.map((item) => (
                    <li key={item.name} className="d-flex justify-content-between text-secondary border-bottom pb-1">
                      <span>{item.name}</span>
                      <strong className="text-dark">{item.time}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div id="commute-matrix" className="card border-0 shadow rounded-4 p-4" style={{ backgroundColor: '#001f4d', color: '#fff' }}>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <h3 className="h4 fw-bold mb-1 text-white">Live Commute Time Matrix</h3>
              <small style={{ color: '#bfdbfe' }}>Estimated travel times from Godrej Blue, BL Saha Road</small>
            </div>
            <div className="btn-group">
              <button
                type="button"
                className={`btn btn-sm fw-semibold ${commuteMode === 'car' ? 'btn-light text-dark' : 'btn-outline-light'}`}
                onClick={() => setCommuteMode('car')}
              >
                By Car
              </button>
              <button
                type="button"
                className={`btn btn-sm fw-semibold ${commuteMode === 'metro' ? 'btn-light text-dark' : 'btn-outline-light'}`}
                onClick={() => setCommuteMode('metro')}
              >
                Via Metro
              </button>
            </div>
          </div>

          <div className="row g-3">
            {COMMUTE_MODES[commuteMode].map((row) => (
              <div className="col-md-6 col-lg-3" key={row.dest}>
                <div className="p-3 rounded-3" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                  <div className="small" style={{ color: '#dbeafe' }}>{row.dest}</div>
                  <div className="fs-5 fw-bold text-white">{row.duration}</div>
                  <div className="small text-warning">{row.dist}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
