import { BriefingId, ModuleId } from './store';

export interface BriefingStep {
  atSec: number;
  module: ModuleId;
  subview?: string;
  monthIndex?: number;
  city?: string | null;
  routeIndex?: number | null;
  rewardPct?: number;
  cutoff?: number;
  caption: string;
}

export interface BriefingDef {
  id: BriefingId;
  title: string;
  subtitle: string;
  durationSec: number;
  steps: BriefingStep[];
}

export const BRIEFINGS: BriefingDef[] = [
  {
    id: 'growth',
    title: 'Growth to 30 cities',
    subtitle: '23s · Tier-2/3 shift & Jaipur/Kochi surge',
    durationSec: 23,
    steps: [
      {
        atSec: 0,
        module: 'acquire',
        subview: 'tier_shift',
        monthIndex: 0,
        city: null,
        routeIndex: null,
        caption: 'Jan 2025: 66% of cards sit in Tier-1 metros.',
      },
      {
        atSec: 6,
        module: 'acquire',
        subview: 'new_cards',
        monthIndex: 14,
        city: 'Jaipur',
        caption: 'Mar 2026: Tier-2 travel hubs accelerate ahead of Series C.',
      },
      {
        atSec: 12,
        module: 'acquire',
        subview: 'tier_shift',
        monthIndex: 20,
        city: 'Kochi',
        caption: 'Sep 2026: Axis Bank RuPay + Mastercard launch widens reach.',
      },
      {
        atSec: 18,
        module: 'acquire',
        subview: 'funnel',
        monthIndex: 23,
        city: null,
        caption: 'Dec 2026: Tier-2 & Tier-3 reach 50% of total cards.',
      },
    ],
  },
  {
    id: 'reward',
    title: 'The reward equation',
    subtitle: '22s · 10%/700 vs 6.5%/720 optimum',
    durationSec: 22,
    steps: [
      {
        atSec: 0,
        module: 'earn',
        subview: 'waterfall',
        monthIndex: 23,
        city: null,
        routeIndex: null,
        rewardPct: 10,
        cutoff: 700,
        caption: 'At 10% headline rewards, rewards consume 44% of gross revenue.',
      },
      {
        atSec: 7,
        module: 'reward',
        subview: 'curve',
        monthIndex: 23,
        rewardPct: 10,
        cutoff: 700,
        caption: 'Headline 10% / 700 cut-off delivers ₹ 247.9 Cr 12m value.',
      },
      {
        atSec: 14,
        module: 'reward',
        subview: 'curve',
        monthIndex: 23,
        rewardPct: 6.5,
        cutoff: 720,
        caption: 'Optimum 6.5% / 720 lifts 12m value created to ₹ 298.2 Cr.',
      },
    ],
  },
  {
    id: 'risk',
    title: 'Risk hotspots',
    subtitle: '21s · Jaipur & Tier-3 delinquency watch',
    durationSec: 21,
    steps: [
      {
        atSec: 0,
        module: 'risk',
        subview: 'tiers',
        monthIndex: 23,
        city: null,
        routeIndex: null,
        caption: 'Tier-3 30+ DPD rises faster than mature Tier-1 books.',
      },
      {
        atSec: 7,
        module: 'risk',
        subview: 'hotspots',
        monthIndex: 23,
        city: 'Patna',
        caption: 'High-DPD smaller markets carry disproportionate loss severity.',
      },
      {
        atSec: 14,
        module: 'risk',
        subview: 'vintages',
        monthIndex: 23,
        city: 'Jaipur',
        caption: 'Seasoned vintages stabilize below 3.5% cumulative 90+ DPD.',
      },
    ],
  },
  {
    id: 'funding',
    title: 'Funding & runway',
    subtitle: '22s · Series B, Series C & Axis milestone',
    durationSec: 22,
    steps: [
      {
        atSec: 0,
        module: 'fund',
        subview: 'runway',
        monthIndex: 3,
        city: null,
        routeIndex: null,
        caption: 'Apr 2025: $40M Series B extends runway during UPI build-out.',
      },
      {
        atSec: 7,
        module: 'fund',
        subview: 'runway',
        monthIndex: 16,
        caption: 'May 2026: $63M Series C led by General Catalyst adds cash buffer.',
      },
      {
        atSec: 14,
        module: 'fund',
        subview: 'partners',
        monthIndex: 23,
        caption: 'Dec 2026: 70.1m simulated runway across Federal, BOBCARD & Axis.',
      },
    ],
  },
];
