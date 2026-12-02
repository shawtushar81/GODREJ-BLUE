/**
 * Godrej Blue PRD Interactive Modules
 * - Module 1: Dynamic All-Inclusive Cost Sheet & EMI Simulator
 * - Module 2: Interactive SVG Master Plan & Tower Selector
 * - Module 4: Commute Time & Proximity Routing Filter
 */
(function () {
  /* ==========================================
     Module 1: Cost Estimator & EMI Simulator
     ========================================== */
  const UNIT_CONFIGS = {
    "3bhk_std": { label: "3 BHK Standard", sbua: 1500, carpet: 1050, baseRate: 17334, club: 400000, reg: 50000, maint: 150000 },
    "3bhk_lux": { label: "3 BHK Luxury", sbua: 2050, carpet: 1420, baseRate: 13900, club: 450000, reg: 50000, maint: 185000 },
    "4bhk_lux": { label: "4 BHK Luxury", sbua: 2476, carpet: 1800, baseRate: 16155, club: 500000, reg: 60000, maint: 220000 },
    "4bhk_pres": { label: "4 BHK Presidential", sbua: 2859, carpet: 2210, baseRate: 16509, club: 600000, reg: 75000, maint: 260000 },
  };

  let currentUnit = "3bhk_std";
  let currentPlc = 0; // 0, 0.04, 0.08
  let currentParking = 600000; // 6L single, 11L tandem

  function formatINR(num) {
    if (num >= 10000000) {
      return "₹" + (num / 10000000).toFixed(2) + " Cr";
    }
    return "₹" + Math.round(num).toLocaleString("en-IN");
  }

  function recalcCost() {
    const cfg = UNIT_CONFIGS[currentUnit];
    const floorEl = document.getElementById("prdFloorSlider");
    if (!cfg || !floorEl) return;

    const floor = parseInt(floorEl.value, 10) || 1;
    const floorLabel = document.getElementById("prdFloorLabel");
    if (floorLabel) floorLabel.textContent = floor === 0 ? "Ground" : floor + (floor === 1 ? "st" : floor === 2 ? "nd" : floor === 3 ? "rd" : "th") + " Floor";

    const floorRiseRate = floor > 3 ? (floor - 3) * 50 : 0;
    const plcRate = Math.round(cfg.baseRate * currentPlc);
    const effectiveRate = cfg.baseRate + floorRiseRate + plcRate;

    const baseCost = cfg.sbua * effectiveRate;
    const capitalConsideration = baseCost + cfg.club + currentParking;
    const gst = capitalConsideration * 0.05;
    const stampDuty = capitalConsideration * 0.06;
    const statutory = gst + stampDuty + cfg.reg;
    const allInclusive = capitalConsideration + statutory + cfg.maint;

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setTxt("prdOutUnit", `${cfg.label} (${cfg.sbua.toLocaleString("en-IN")} sq.ft. SBUA)`);
    setTxt("prdOutCarpet", `~${cfg.carpet.toLocaleString("en-IN")} sq.ft.`);
    setTxt("prdOutBase", formatINR(baseCost));
    setTxt("prdOutFloorRise", formatINR(cfg.sbua * floorRiseRate));
    setTxt("prdOutPlc", formatINR(cfg.sbua * plcRate));
    setTxt("prdOutClubParking", formatINR(cfg.club + currentParking));
    setTxt("prdOutGst", formatINR(gst));
    setTxt("prdOutStamp", formatINR(stampDuty + cfg.reg));
    setTxt("prdOutMaint", formatINR(cfg.maint));
    setTxt("prdOutTotal", formatINR(allInclusive));

    // EMI Simulator (80% Loan, 8.6% p.a., 20 years)
    const loanAmt = allInclusive * 0.8;
    const r = 8.6 / 12 / 100;
    const n = 20 * 12;
    const emi = (loanAmt * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    setTxt("prdOutEmi", formatINR(emi) + " / month (80% LTV @ 8.6%, 20 yrs)");
  }

  document.querySelectorAll("[data-prd-unit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-prd-unit]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentUnit = btn.getAttribute("data-prd-unit");
      recalcCost();
    });
  });

  document.querySelectorAll("[data-prd-plc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-prd-plc]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentPlc = parseFloat(btn.getAttribute("data-prd-plc")) || 0;
      recalcCost();
    });
  });

  document.querySelectorAll("[data-prd-parking]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-prd-parking]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentParking = parseInt(btn.getAttribute("data-prd-parking"), 10) || 600000;
      recalcCost();
    });
  });

  document.getElementById("prdFloorSlider")?.addEventListener("input", recalcCost);

  /* ==========================================
     Module 2: SVG Master Plan Tower Selector
     ========================================== */
  const TOWERS = {
    T1: { name: "Tower 1", floors: "G+19", config: "3 BHK Standard & Luxury", facing: "Pond Facing", stage: "Piling & Foundation Completed; Basement Slab Ongoing" },
    T2: { name: "Tower 2", floors: "G+20", config: "3 BHK & 4 BHK Luxury", facing: "Pond Facing", stage: "Podium Slab Casting Ongoing" },
    T3: { name: "Tower 3", floors: "G+20", config: "4 BHK Luxury & Presidential", facing: "Pond Facing", stage: "Podium Slab Casting Ongoing" },
    T4: { name: "Tower 4", floors: "G+19", config: "3 BHK Luxury", facing: "Green Facing", stage: "Basement & Substructure Ongoing" },
    T5: { name: "Tower 5", floors: "G+19", config: "3 BHK Standard & Luxury", facing: "Green Facing", stage: "Basement & Substructure Ongoing" },
    T6: { name: "Tower 6", floors: "G+20", config: "3 BHK & 4 BHK Luxury", facing: "Green Facing", stage: "Excavation & Piling Completed" },
    T7: { name: "Tower 7", floors: "G+20", config: "4 BHK Presidential", facing: "Pond Facing", stage: "Podium Readiness Stage" },
  };

  function selectTower(id) {
    const info = TOWERS[id];
    if (!info) return;
    document.querySelectorAll(".tower-node").forEach((n) => n.classList.remove("active"));
    document.querySelector(`.tower-node[data-tower="${id}"]`)?.classList.add("active");
    document.getElementById("prdTowerName").textContent = info.name;
    document.getElementById("prdTowerFloors").textContent = info.floors;
    document.getElementById("prdTowerConfig").textContent = info.config;
    document.getElementById("prdTowerFacing").textContent = info.facing;
    document.getElementById("prdTowerStage").textContent = info.stage;
  }

  document.querySelectorAll(".tower-node").forEach((node) => {
    node.addEventListener("click", () => selectTower(node.getAttribute("data-tower")));
  });

  let towerFacingFilter = "all";
  let towerUnitFilter = "all";

  function filterTowers() {
    document.querySelectorAll(".tower-node").forEach((node) => {
      const f = node.getAttribute("data-facing");
      const u = node.getAttribute("data-units");
      const matchFacing = towerFacingFilter === "all" || f === towerFacingFilter;
      const matchUnit = towerUnitFilter === "all" || (u && u.includes(towerUnitFilter));
      node.classList.toggle("dimmed", !(matchFacing && matchUnit));
    });
  }

  document.querySelectorAll("[data-tower-facing]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-tower-facing]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      towerFacingFilter = btn.getAttribute("data-tower-facing");
      filterTowers();
    });
  });

  document.querySelectorAll("[data-tower-unit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-tower-unit]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      towerUnitFilter = btn.getAttribute("data-tower-unit");
      filterTowers();
    });
  });

  /* ==========================================
     Module 4: Commute Matrix Mode Filter
     ========================================== */
  document.querySelectorAll("[data-commute-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-commute-mode]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.getAttribute("data-commute-mode");
      document.querySelectorAll("#prdCommuteBody tr").forEach((tr) => {
        const rowModes = tr.getAttribute("data-modes") || "";
        tr.style.display = mode === "all" || rowModes.includes(mode) ? "" : "none";
      });
    });
  });

  window.addEventListener("DOMContentLoaded", () => {
    recalcCost();
    selectTower("T1");
  });
})();
