import React, { useState } from 'react';

const TOWERS = [
  { id: 'T1', x: 70, y: 70, config: '3 BHK Residences', floors: 'B+G+19', view: 'B.L. Saha Road & Podium Greens' },
  { id: 'T2', x: 185, y: 55, config: '3 BHK & 4 BHK', floors: 'B+G+21', view: 'Central Podium & Clubhouse' },
  { id: 'T3', x: 300, y: 55, config: '4 BHK Luxury', floors: 'B+G+21', view: 'Direct Natural Pond & Infinity Pool' },
  { id: 'T4', x: 415, y: 70, config: '4 BHK + Servant', floors: 'B+G+22', view: 'Panoramic Pondside & Tolly Club Greens' },
  { id: 'T5', x: 115, y: 230, config: '3 BHK Corner', floors: 'B+G+19', view: 'Landscaped Podium & Kids Zone' },
  { id: 'T6', x: 250, y: 245, config: '3 & 4 BHK', floors: 'B+G+20', view: 'Pondside Promenade & Clubhouse' },
  { id: 'T7', x: 385, y: 230, config: '4 BHK + Servant', floors: 'B+G+22', view: 'Signature Waterbody & Yoga Lawn' },
];

export default function MasterPlanSvg({ onOpenModal }) {
  const [selectedTower, setSelectedTower] = useState(TOWERS[2]);

  return (
    <section id="masterplan-svg" className="py-5 bg-white">
      <div className="container py-lg-3">
        <div className="text-center mb-4">
          <span className="text-uppercase fw-bold small" style={{ color: '#7a1c38', letterSpacing: '1.5px' }}>
            Interactive 7.44-Acre Site Plan
          </span>
          <h2 className="fw-bold mt-2" style={{ color: '#001f4d' }}>
            Explore Towers T1–T7 &amp; Central Pond
          </h2>
          <p className="text-muted small">Click any tower on the master plan to inspect views, height, and unit mix.</p>
        </div>

        <div className="row g-4 align-items-center">
          <div className="col-lg-7">
            <div className="p-3 rounded-4 border shadow-sm" style={{ backgroundColor: '#f8fafc' }}>
              <svg viewBox="0 0 520 320" className="w-100 h-auto" role="img" aria-label="Godrej Blue 7.44 Acre Master Plan">
                <rect x="10" y="10" width="500" height="300" rx="18" fill="#e6f4ea" stroke="#94a3b8" strokeWidth="2" />
                {/* Podium Greens */}
                <rect x="45" y="105" width="430" height="110" rx="16" fill="#d1fae5" stroke="#10b981" strokeDasharray="4 4" />
                {/* Central Pond */}
                <ellipse cx="260" cy="160" rx="95" ry="38" fill="#38bdf8" opacity="0.82" stroke="#0284c7" strokeWidth="2" />
                <text x="260" y="156" textAnchor="middle" fill="#082f49" fontSize="12" fontWeight="700">
                  NATURAL POND
                </text>
                <text x="260" y="172" textAnchor="middle" fill="#0c4a6e" fontSize="9">
                  5+ Pondside Amenities
                </text>

                {/* Clubhouse */}
                <rect x="40" y="138" width="76" height="44" rx="8" fill="#7a1c38" />
                <text x="78" y="158" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">
                  CLUBHOUSE
                </text>
                <text x="78" y="170" textAnchor="middle" fill="#fde68a" fontSize="8">
                  35,000+ Sq.Ft.
                </text>

                {/* Towers T1-T7 */}
                {TOWERS.map((tower) => {
                  const isSelected = selectedTower.id === tower.id;
                  return (
                    <g
                      key={tower.id}
                      onClick={() => setSelectedTower(tower)}
                      style={{ cursor: 'pointer' }}
                    >
                      <rect
                        x={tower.x - 24}
                        y={tower.y - 18}
                        width="48"
                        height="36"
                        rx="8"
                        fill={isSelected ? '#7a1c38' : '#002e6e'}
                        stroke={isSelected ? '#facc15' : '#ffffff'}
                        strokeWidth={isSelected ? '3' : '2'}
                      />
                      <text
                        x={tower.x}
                        y={tower.y + 5}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="13"
                        fontWeight="700"
                      >
                        {tower.id}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card border-0 shadow rounded-4 p-4">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="badge px-3 py-2 text-white" style={{ backgroundColor: '#7a1c38' }}>
                  Tower {selectedTower.id} Selected
                </span>
                <span className="small text-muted fw-semibold">{selectedTower.floors}</span>
              </div>
              <h4 className="fw-bold mb-2" style={{ color: '#001f4d' }}>
                {selectedTower.config}
              </h4>
              <p className="text-secondary mb-3">
                <strong>Primary Orientation:</strong> {selectedTower.view}
              </p>
              <div className="p-3 rounded-3 bg-light small text-muted mb-4">
                Vehicle-free podium level connectivity with direct elevator access to landscaped greens and the 35,000+ sq.ft. Clubhouse.
              </div>
              <button
                type="button"
                className="btn text-white fw-semibold w-100"
                style={{ backgroundColor: '#002e6e' }}
                onClick={() => onOpenModal('enquiry')}
              >
                Check Unit Availability in {selectedTower.id}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
