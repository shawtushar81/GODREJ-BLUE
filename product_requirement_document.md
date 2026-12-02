# Product Requirement Document (PRD)
## Project: Godrej Blue Official Flagship Digital Experience & SEO Engine
**Document Version:** 1.0  
**Target Release:** Q1 2027  
**Status:** Ready for Development  

---

## 1. Executive Summary & Objective

### 1.1 Problem Statement
Dozens of third-party real estate brokers, channel partners, and affiliate agencies create thin, generic "dummy" microsites using keyword-stuffed domain names (e.g., `godrejblue-kolkata.com`, `godrej-newalipore.in`). These sites siphon high-intent buyer searches, distort official pricing information, capture unauthorized customer data, and deliver a high bounce rate due to lack of authentic digital assets.

### 1.2 Core Objective
Deliver a fast, authoritative, interactive flagship portal that outperforms third-party portals on Search Engine Result Pages (SERPs) across core transactional queries (`godrej blue price`, `godrej blue floor plan`, `godrej blue rera number`). The platform must convert organic visits into validated sales-ready appointments through high-utility interactive web utilities.

---

## 2. Core Personas & User Journeys

| Persona | Primary Goal | Key Friction Point | Platform Solution |
| :--- | :--- | :--- | :--- |
| **High Net-Worth End-User (HNI)** | Evaluate luxury 3/4 BHK layout feasibility, Vaastu alignment, natural lake view orientation. | Dummy broker sites show low-res watermarked images with zero architectural depth. | Interactive Master Plan & 3D Floor Plate Explorer with sun-path and water-view toggles. |
| **Non-Resident Indian (NRI) Investor** | Understand unit pricing, tax implications, payment schedules, and rental yields in South Kolkata. | Hidden prices, aggressive unverified call-back requests without upfront estimates. | Transparent Dynamic Cost Estimator & Bank EMI simulator with exportable breakdown PDFs. |
| **Search Engine Bot (Googlebot)** | Discover valid schemas, entity relationships, authoritative RERA disclosures, and updated content. | Thin broker pages with duplicate copy and no structured data. | Deep Schema stacking (`RealEstateListing`, `Product`, `FAQPage`, `Place`), edge-rendered SSR, XML index matrices. |

---

## 3. Detailed Functional Modules & Specifications

```
                              ┌────────────────────────────────────────┐
                              │           User / Search Engine         │
                              └───────────────────┬────────────────────┘
                                                  │
                                                  ▼
                              ┌────────────────────────────────────────┐
                              │     Godrej Blue Flagship Platform      │
                              └───────┬──────────────┬───────────────┬─┘
                                      │              │               │
            ┌─────────────────────────┘              │               └─────────────────────────┐
            ▼                                        ▼                                         ▼
┌───────────────────────┐        ┌───────────────────────────────┐         ┌───────────────────────┐
│ Interactive Features  │        │       SEO & Data Layer        │         │ Conversion Engine     │
│ - Cost Estimator      │        │ - Schema Stacking (JSON-LD)   │         │ - Gated RERA Kit      │
│ - Interactive Planner │        │ - Commute / Distance Engine   │         │ - WhatsApp / SMS OTP  │
│ - EMI Simulator       │        │ - Construction Milestone Hub  │         │ - CRM Webhook Bridge  │
└───────────────────────┘        └───────────────────────────────┘         └───────────────────────┘
```

---

### Module 1: Dynamic All-Inclusive Cost Sheet & Pricing Calculator

#### Functional Scope
Instead of basic "Price on Request" placeholders, provide users with a real-time, interactive unit price configurator reflecting typical South Kolkata luxury real estate breakdowns.

#### Input Parameters:
1. **Typology:** 
   * `3 BHK Standard` (SBUA: 1,500 sq.ft. | Carpet: ~1,050 sq.ft.)
   * `3 BHK Luxury` (SBUA: 2,050 sq.ft. | Carpet: ~1,420 sq.ft.)
   * `4 BHK Luxury` (SBUA: 2,476 sq.ft. | Carpet: ~1,800 sq.ft.)
   * `4 BHK Presidential` (SBUA: 2,859 sq.ft. | Carpet: ~2,210 sq.ft.)
2. **Floor Level Slider:** Ground to 20th Floor (Calculates Floor Rise Charges: ₹50/sq.ft. per floor above 3rd).
3. **Parking Options:** Single Covered Basement, Tandem / Double Covered.
4. **Preferential Location Attribute (PLC):** Lake-Facing (+8%) vs. Internal Club / Podium Facing (+4%).

#### Calculation Formula:
$$\text{Base Cost} = \text{SBUA} \times (\text{Base Rate} + \text{Floor Rise} + \text{PLC})$$
$$\text{Total Capital Consideration} = \text{Base Cost} + \text{Club Membership} + \text{Covered Parking Slot}$$
$$\text{Statutory Cost} = (\text{Total Consideration} \times 0.05 \text{ [GST]}) + (\text{Total Consideration} \times 0.06 \text{ [Stamp Duty]}) + \text{Registration Flat Fees}$$
$$\text{Final All-Inclusive Outlay} = \text{Total Capital Consideration} + \text{Statutory Cost} + \text{Advance Maintenance Reserve}$$

#### Outputs & User Action:
* Interactive on-screen summary updating in under 16ms without page reload.
* **Call-to-Action (CTA):** "Download Official Unit Cost Breakup in PDF" (Triggers verified phone/email verification modal).

---

### Module 2: Interactive Master Plan & Tower Selector (SVG-Based Canvas)

#### Functional Scope
A mobile-friendly responsive vector layout of the 7.44-acre parcel on BL Saha Road displaying all 7 residential towers, central 0.8-acre waterbody, and clubhouse.

#### Functional Specifications:
* **Interactive Hover/Touch States:** Highlighting individual towers (Towers 1 through 7) displays live metadata overlay:
  * Number of Floors: G+19 / G+20
  * Configurations housed in the tower
  * Immediate facing direction (Central Natural Pond vs. Open South Greens)
  * Construction Stage: Under Excavation / Podium Ready / Structural Framework
* **Filter Toggles:**
  * View Direction: Pond Facing / Green Facing
  * Unit Type: 3 BHK / 4 BHK
* **Performance Benchmark:** SVG rendered client-side; maximum bundle size under 85 KB; zero external canvas dependencies to safeguard Google Core Web Vitals (LCP < 1.8s).

---

### Module 3: Verified WBRERA Compliance & Document Repository

#### Functional Scope
Dummy broker sites rarely host legal documentation because they lack authorization. This module demonstrates authority, satisfying Google's E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) criteria.

#### Functional Specifications:
* Display prominent, permanent verification badge:
  * **Authority:** West Bengal Real Estate Regulatory Authority (WBRERA)
  * **Registration Number:** `WBRERA/P/KOL/2024/002211`
  * **Status Verification Check:** Active & Approved
  * **Official Portal Link:** `https://rera.wb.gov.in/`
* **Downloadable Assets (Gated via Lead Modal):**
  * Sanctioned Architectural Master Layout Plan (PDF)
  * Title Deed Search & Legal Non-Encumbrance Report Summary
  * Bank Loan Approval Confirmation Letters (SBI, HDFC Bank, ICICI Bank, Axis Bank)
  * Standard Agreement for Sale (Sample Template)

---

### Module 4: Commute Time & Proximity Routing Matrix

#### Functional Scope
Replaces static text lists with an interactive commute estimator allowing prospective buyers to evaluate transit times based on transportation mode.

#### Commute Matrix Data:
| Landmark / Hub | Category | Distance (km) | Peak Commute (Car) | Transit Mode |
| :--- | :--- | :--- | :--- | :--- |
| **Mahanayak Uttam Kumar Metro** | Metro Station | 2.1 km | 6 mins | E-Rickshaw / Car |
| **Rabindra Sarobar Metro** | Metro Station | 3.4 km | 9 mins | Car / Auto |
| **Tollygunge Club & RCGC** | Recreation / Golf | 2.6 km | 7 mins | Car |
| **South City Mall** | Lifestyle / Retail | 4.8 km | 12 mins | Car |
| **MR Bangur Hospital** | Healthcare | 3.2 km | 8 mins | Ambulance / Car |
| **Sri Sri Academy** | Education | 2.8 km | 8 mins | School Bus / Car |
| **Alipore Presidency Jail Museum** | Heritage / Civic | 5.1 km | 14 mins | Car |

#### Technical Implementation:
* Pre-cached static route polylines using Mapbox GL or Google Static Maps API to eliminate unnecessary dynamic API calls, minimizing overhead and third-party script execution.

---

### Module 5: Construction Progress & Timeline Tracker

#### Functional Scope
Captures long-tail search traffic for `"godrej blue construction status"`, `"godrej blue possession date"`, and `"godrej blue bl saha road latest photos"`.

#### Functional Specifications:
* **Timeline Bar:** Graphic tracker showing milestones:
  * Milestone 1: Site Land Clearance & Soil Testing (Completed - Q3 2024)
  * Milestone 2: Piling & Foundation Work (Completed - Q1 2025)
  * Milestone 3: Basement & Podium Slab Casting (Ongoing - 2026)
  * Milestone 4: Tower Superstructure G+20 (Scheduled - 2027–2028)
  * Milestone 5: Finishing & Clubhouse Commissioning (Scheduled - 2028–2029)
  * Milestone 6: Handover & Key Handover (Target - July to Sept 2029)
* **Monthly Visual Logs:** Dedicated photo gallery and YouTube embedded 4K drone walkthrough with verified schema timestamps.

---

## 4. Technical Architecture & On-Page SEO Engine

### 4.1 Tech Stack Recommendation
* **Framework:** Next.js (App Router) or Astro for static site generation (SSG) with incremental static regeneration (ISR).
* **Styling:** Tailwind CSS (utility-first, lightweight CSS bundle < 25 KB).
* **Hosting / Edge CDN:** Vercel / Cloudflare Pages with edge nodes in Mumbai and Kolkata.
* **Form Processing & Lead Routing:** Serverless Edge Functions sending direct webhooks to Godrej Salesforce / LeadSquared CRM.

### 4.2 Automated JSON-LD Schema Architecture
Every page must dynamically inject stacked schemas:
1. `RealEstateListing`: Enclosing project name, geo-coordinates, base pricing, and availability.
2. `SingleFamilyResidence`: Describing room configurations (3 BHK & 4 BHK), carpet area, and bathroom counts.
3. `FAQPage`: Encoding high-frequency buyer questions to capture Google SERP rich snippet accordions.
4. `BreadcrumbList`: Standardizing site path navigation for organic indexing.

---

## 5. Lead Capture & CRM Routing Specifications

### 5.1 Lead Capture Modals
* **Low-Friction Capture (Exit-Intent / Brochure Download):**
  * Full Name
  * Mobile Number (with automatic Indian/International country dial code detection)
  * Email Address
  * OTP Verification via SMS/WhatsApp to eliminate spam affiliate numbers.
* **High-Intent Capture (Private Site Walkthrough Booking):**
  * Preferred Date & Time Slot
  * Preferred Unit: 3 BHK vs. 4 BHK
  * Need for Dedicated Transportation Pick-up (South City / Tollygunge Metro)

### 5.2 API Integration Webhook
* **Payload Structure:**
```json
{
  "lead_source": "official_godrej_blue_portal",
  "campaign_medium": "organic_seo",
  "referrer_url": "https://www.godrejblue-official.com/pricing-plans",
  "customer": {
    "name": "Arunava Sen",
    "phone": "+9198300XXXXX",
    "email": "asen@example.com",
    "otp_verified": true
  },
  "inquiry_details": {
    "typology_interest": "3BHK_LUXURY",
    "estimated_budget": "INR_2.85_CR",
    "site_visit_requested": "2027-01-15T11:00:00+05:30",
    "utm_keyword": "godrej blue price list"
  }
}
```

---

## 6. Success Metrics & Performance KPIs

| KPI Metric | Baseline (Competitor Dummy Sites) | Godrej Blue Portal Target | Measurement Method |
| :--- | :--- | :--- | :--- |
| **Google PageSpeed Insights (Mobile)** | 42 – 65 | **92+** | Google Lighthouse / Core Web Vitals |
| **Cumulative Layout Shift (CLS)** | > 0.15 | **< 0.02** | Search Console Page Experience Report |
| **SERP Rank for Primary Keywords** | Page 2–4 | **Top 1–3 Positions** | Google Search Console / Ahrefs |
| **Average Dwell Time** | 45 seconds | **> 2 minutes 45 seconds** | Google Analytics 4 (Engagement Rate) |
| **Form Lead Qualification Rate** | 12% (Broker spam) | **> 68% (Verified OTP HNIs)** | CRM Opportunity Conversion Rate |