# Godrej Blue SEO Keyword Clusters & Content Repository

This repository contains all 40 production-ready SEO articles organized into semantic keyword clusters for **Godrej Blue (82/1 BL Saha Road, New Alipore, Kolkata 700053)**.

## Cluster Directory Structure
- `cluster_1_core_project_intelligence/`: Floor plans, pricing, sample flat, construction status, brochure, maintenance, parking.
- `cluster_2_micromarket_and_location/`: BL Saha Road transformation, Tollygunge Metro connectivity, gated communities, Tolly Club, hospitals.
- `cluster_3_buyer_problem_and_upgrade/`: 4 BHK layouts, 2029 delivery strategy, bungalow downsizing, balcony decks, soundproofing, Vaastu.
- `cluster_4_competitor_comparisons/`: Head-to-head comparisons against Tata 88 East, Sugam Morya, Emami Aamod, and PS Navyom.
- `cluster_5_legal_and_financial/`: WBRERA title verification, SBI loan approvals, bank APF directory, Section 54 capital gains.
- `cluster_6_nri_investment/`: NRI investment playbook, FEMA/RERA guidelines, remote digital bookings, overseas home loans.

## Integration Methods
1. **Next.js (App Router / Pages Router):** Place markdown files in `/content/blogs/` and parse with `gray-matter` and `next-mdx-remote`.
2. **PHP / Apache (.htaccess):** Read markdown or generated HTML using standard PHP endpoints or load `articles_metadata.json` into MySQL.
3. **Antigravity Workflow:** Point Antigravity to this folder and use the provided prompt to automate component creation, internal routing, and schema injection.
