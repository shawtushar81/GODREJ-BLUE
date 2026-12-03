import React, { useState, useMemo } from 'react';

const UNIT_OPTIONS = [
  { id: '3bhk', label: '3 BHK (1500 - 2100 sq.ft)', baseCr: 2.6 },
  { id: '4bhk', label: '4 BHK (2400 sq.ft)', baseCr: 4.0 },
  { id: '4bhk_servant', label: '4 BHK + Servant (2900 sq.ft)', baseCr: 4.72 },
];

export default function CostEstimator({ onOpenModal }) {
  const [unitId, setUnitId] = useState('3bhk');
  const [floorTier, setFloorTier] = useState('mid');
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);

  const selectedUnit = UNIT_OPTIONS.find((u) => u.id === unitId) || UNIT_OPTIONS[0];

  const calc = useMemo(() => {
    const floorAddon = floorTier === 'low' ? 0 : floorTier === 'mid' ? 0.08 : 0.16;
    const agreementValue = selectedUnit.baseCr + floorAddon;
    const gstAndReg = agreementValue * 0.12; // Indicative 5% GST + 7% Stamp Duty & Reg
    const totalCostCr = agreementValue + gstAndReg;

    const loanAmountRs = agreementValue * (1 - downPaymentPct / 100) * 10000000;
    const monthlyRate = interestRate / 12 / 100;
    const months = tenureYears * 12;

    let emi = 0;
    if (monthlyRate > 0 && months > 0) {
      const factor = Math.pow(1 + monthlyRate, months);
      emi = (loanAmountRs * monthlyRate * factor) / (factor - 1);
    }

    return {
      agreementValue: agreementValue.toFixed(2),
      gstAndReg: gstAndReg.toFixed(2),
      totalCostCr: totalCostCr.toFixed(2),
      loanCr: (loanAmountRs / 10000000).toFixed(2),
      emiFormatted: Math.round(emi).toLocaleString('en-IN'),
    };
  }, [selectedUnit, floorTier, downPaymentPct, interestRate, tenureYears]);

  return (
    <section id="cost-estimator" className="py-5" style={{ backgroundColor: '#f1f5f9' }}>
      <div className="container py-lg-3">
        <div className="text-center mb-4">
          <span className="text-uppercase fw-bold small" style={{ color: '#7a1c38', letterSpacing: '1.5px' }}>
            Smart Financial Planning
          </span>
          <h2 className="fw-bold mt-2" style={{ color: '#001f4d' }}>
            Dynamic Cost Estimator &amp; EMI Simulator
          </h2>
        </div>

        <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
          <div className="row g-0">
            <div className="col-lg-7 p-4 p-lg-5 bg-white">
              <div className="mb-4">
                <label className="form-label fw-semibold text-dark">Select Residence Configuration</label>
                <div className="d-flex flex-wrap gap-2">
                  {UNIT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setUnitId(opt.id)}
                      className={`btn btn-sm px-3 py-2 fw-semibold ${
                        unitId === opt.id ? 'text-white' : 'btn-outline-secondary'
                      }`}
                      style={unitId === opt.id ? { backgroundColor: '#002e6e', borderColor: '#002e6e' } : {}}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold text-dark">Preferred Floor Band</label>
                <div className="btn-group w-100" role="group">
                  {[
                    { id: 'low', label: 'Lower Floors (1-7)' },
                    { id: 'mid', label: 'Mid Rise (8-16)' },
                    { id: 'high', label: 'Sky Deck (17+)' },
                  ].map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      className={`btn btn-sm fw-semibold ${
                        floorTier === tier.id ? 'btn-dark' : 'btn-outline-dark'
                      }`}
                      onClick={() => setFloorTier(tier.id)}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Down Payment: {downPaymentPct}%</label>
                  <input
                    type="range"
                    className="form-range"
                    min="10"
                    max="60"
                    step="5"
                    value={downPaymentPct}
                    onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Interest Rate: {interestRate}%</label>
                  <input
                    type="range"
                    className="form-range"
                    min="7.0"
                    max="11.5"
                    step="0.25"
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Tenure: {tenureYears} Years</label>
                  <input
                    type="range"
                    className="form-range"
                    min="5"
                    max="30"
                    step="5"
                    value={tenureYears}
                    onChange={(e) => setTenureYears(Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            <div
              className="col-lg-5 p-4 p-lg-5 text-white d-flex flex-column justify-content-between"
              style={{ background: 'linear-gradient(135deg, #001f4d 0%, #0a3b7a 100%)' }}
            >
              <div>
                <div className="small text-uppercase opacity-75 mb-1">Estimated Monthly EMI</div>
                <div className="display-6 fw-bold mb-4">₹ {calc.emiFormatted} / mo</div>

                <div className="d-flex justify-content-between py-2 border-bottom border-white border-opacity-25 small">
                  <span>Indicative Agreement Value</span>
                  <strong>₹ {calc.agreementValue} Cr*</strong>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom border-white border-opacity-25 small">
                  <span>Est. GST &amp; Stamp Duty (~12%)</span>
                  <strong>₹ {calc.gstAndReg} Cr*</strong>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom border-white border-opacity-25 small">
                  <span>All-Inclusive Estimate</span>
                  <strong>₹ {calc.totalCostCr} Cr*</strong>
                </div>
                <div className="d-flex justify-content-between py-2 small">
                  <span>Loan Principal ({100 - downPaymentPct}%)</span>
                  <strong>₹ {calc.loanCr} Cr</strong>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-light fw-bold mt-4 py-2"
                style={{ color: '#001f4d' }}
                onClick={() => onOpenModal('enquiry')}
              >
                Get Official Tower-Wise Cost Sheet
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
