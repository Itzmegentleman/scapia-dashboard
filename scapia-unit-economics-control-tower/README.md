# Scapia Unit Economics Control Tower

Interactive 3D cartographic-aviation control tower and unit economics model analyzing card growth, cohort retention, corridor mix, contribution margin waterfall, credit risk (DPD30/DPD90), and reward/underwriting sensitivity.

## Core Modules

- **Overview & Network Atlas** — National portfolio summary paired with a 3D India geospatial stage showing city footprints, tier distribution, and international travel corridors.
- **Acquisition & Activation Funnel** — Card issuance, activation conversion, CAC trajectory, and city-tier expansion across Tier 1, Tier 2, and Tier 3 markets.
- **Spend & Category Mix** — Monthly spend per active card, merchant category composition, and Scapia Pay UPI credit adoption.
- **Unit Economics & Margin Waterfall** — Per-card revenue streams (interchange, travel booking take-rate, financing, fees) net of rewards, credit losses, and cost to serve.
- **Cohort Retention & Spend Ramp** — Vintage retention curves and spend maturation over a cardholder's first 12+ months.
- **Credit Risk & Vintage Delinquency** — City- and tier-level DPD30/DPD90 delinquency tracking alongside loss-sharing dynamics.
- **Interactive Scenario Simulator** — Live reward-rate and credit-cutoff sensitivity lab computing 12-month value creation, payback period, and optimal underwriting bounds.

## Tech Stack

- **React 19** & **TypeScript**
- **Vite** & **Tailwind CSS**
- **Three.js** (procedural 3D map, towers, flight arcs, and aircraft)
- **MapLibre GL** & **deck.gl**
- **D3** (custom SVG charts, waterfalls, heatmaps, and sensitivity curves)

## Local Setup

```bash
npm install
npm run dev      # Starts the local development server
npm run build    # Creates the production bundle in dist/
```
