export type ChapterId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface ControlTowerState {
  monthIndex: number;
  selectedCity: string | null;
  selectedRouteIndex: number | null;
  chapter: ChapterId;
  rewardPct: number;
  cutoff: number;
}

export interface ChapterMeta {
  id: Exclude<ChapterId, 0>;
  num: string;
  short: string;
  title: string;
  lensTitle: string;
  heightMeaning: string;
  colorMeaning: string;
  ticks: { label: string; color: string }[];
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 1,
    num: '01',
    short: 'Acquire',
    title: 'Growth beyond metros',
    lensTitle: 'New card issuance',
    heightMeaning: 'Height = new cards issued',
    colorMeaning: 'Pulse = 6-month growth',
    ticks: [
      { label: 'Steady', color: '#DCD3FC' },
      { label: 'Expanding', color: '#A794FF' },
      { label: 'Surge', color: '#5B35F5' },
    ],
  },
  {
    id: 2,
    num: '02',
    short: 'Spend',
    title: 'Everyday spend & UPI credit',
    lensTitle: 'Monthly card spend',
    heightMeaning: 'Height = monthly spend (₹ Cr)',
    colorMeaning: 'Color = spend / active card',
    ticks: [
      { label: '₹12k', color: '#DCD3FC' },
      { label: '₹15k', color: '#A794FF' },
      { label: '₹18k+', color: '#5B35F5' },
    ],
  },
  {
    id: 3,
    num: '03',
    short: 'Travel',
    title: 'Booking corridors & gateways',
    lensTitle: 'Travel booking corridors',
    heightMeaning: 'Arcs = flight bookings',
    colorMeaning: 'Cyan = intl · Indigo = domestic',
    ticks: [
      { label: 'Domestic', color: '#5B35F5' },
      { label: 'Intl gateway', color: '#00A6B8' },
    ],
  },
  {
    id: 4,
    num: '04',
    short: 'Earn',
    title: 'Unit economics per active card',
    lensTitle: 'Active base & margin',
    heightMeaning: 'Height = active cards',
    colorMeaning: 'Color = contribution / card',
    ticks: [
      { label: '≤₹95', color: '#E04848' },
      { label: '₹120', color: '#D97706' },
      { label: '₹155+', color: '#0E9F6E' },
    ],
  },
  {
    id: 5,
    num: '05',
    short: 'Reward',
    title: 'Reward & underwriting sensitivity',
    lensTitle: 'Reward projection',
    heightMeaning: 'Solid = current · Wire = projected',
    colorMeaning: 'Color = projected margin',
    ticks: [
      { label: 'Squeezed', color: '#E04848' },
      { label: 'Balanced', color: '#6D4BFF' },
      { label: 'Accretive', color: '#0E9F6E' },
    ],
  },
  {
    id: 6,
    num: '06',
    short: 'Risk',
    title: 'Delinquency & vintage quality',
    lensTitle: 'Portfolio delinquency',
    heightMeaning: 'Height = 30+ DPD %',
    colorMeaning: 'Disk = local 30+ DPD heat',
    ticks: [
      { label: '≤2.0%', color: '#A794FF' },
      { label: '2.8%', color: '#D97706' },
      { label: '≥3.8%', color: '#E04848' },
    ],
  },
  {
    id: 7,
    num: '07',
    short: 'Retain',
    title: 'Retention & 12-month spend ramp',
    lensTitle: 'Cohort maturity mix',
    heightMeaning: 'Height = share > 6m on book',
    colorMeaning: 'Color = spend retention',
    ticks: [
      { label: 'Young', color: '#DCD3FC' },
      { label: 'Ramping', color: '#A794FF' },
      { label: 'Seasoned', color: '#5B35F5' },
    ],
  },
  {
    id: 8,
    num: '08',
    short: 'Fund',
    title: 'Burn, runway & bank partners',
    lensTitle: 'Bank partner mix',
    heightMeaning: 'Height = active cards',
    colorMeaning: 'Ring = Federal / BOBCARD / Axis',
    ticks: [
      { label: 'Federal', color: '#5B35F5' },
      { label: 'BOBCARD', color: '#00A6B8' },
      { label: 'Axis', color: '#0E9F6E' },
    ],
  },
];

export interface UnitEconomicsPoint {
  spend: number;
  interchange: number;
  booking: number;
  finance: number;
  fees: number;
  revenue: number;
  reward: number;
  credit_loss: number;
  serve: number;
  contribution: number;
}

export interface MonthlyPnlPoint {
  month: string;
  revenue_cr: number;
  reward_cost_cr: number;
  credit_loss_cr: number;
  cost_to_serve_cr: number;
  contribution_cr: number;
  marketing_cr: number;
  people_cr: number;
  tech_other_cr: number;
  net_result_cr: number;
  funding_inflow_cr: number;
  cash_cr: number;
  runway_months: number;
}

export interface CityData {
  name: string;
  lat: number;
  lon: number;
  tier: 1 | 2 | 3;
  series: {
    cards: number[];
    active_cards: number[];
    spend_cr: number[];
    contribution_per_active_inr: number[];
    dpd30_pct: number[];
    new_cards: number[];
  };
}

export interface RouteData {
  origin: string;
  destination: string;
  dest_lat: number;
  dest_lon: number;
  kind: 'international' | 'domestic';
  avg_fare_inr: number;
  share_of_flights: number;
  monthly_bookings: number[];
}

export interface FunnelPoint {
  month: string;
  installs: number;
  applications: number;
  approved: number;
  first_spend_30d: number;
  first_travel_booking_90d: number;
  apply_rate: number;
  approval_rate: number;
  activation_rate: number;
  booking_rate: number;
}

export interface CohortRetention {
  cohort: string;
  spend_retention_index: (number | null)[];
}

export interface SpendRampCohort {
  cohort: string;
  spend_per_card_vs_mature_by_month_on_book: (number | null)[];
}

export interface InsightItem {
  id: string;
  text: string;
  metric: string;
}

export interface VintageDpd {
  cohort: string;
  cum_dpd90_pct_by_mob: (number | null)[];
}

export interface TierRisk {
  tier: 1 | 2 | 3;
  dpd30_pct: number[];
  dpd90_pct: number[];
}

export interface PartnerNetworkMix {
  month: string;
  federal_bank: number;
  bobcard: number;
  axis_bank: number;
  visa_share: number;
  rupay_share: number;
  mastercard_share: number;
}

export interface TimelineEvent {
  month: string;
  label: string;
  type: 'funding' | 'product' | 'partner';
  verified: boolean;
}

export interface WhatIfConstants {
  IC_CARD: number;
  IC_UPI: number;
  FIN_SHARE_MONTHLY: number;
  FEES_INR: number;
  TAKE_RATE: number;
  ELIG: number;
  BREAKAGE: number;
  REDEMPTION_COST_RATIO: number;
  LOSS_RATE_ANNUAL: number;
  SCAPIA_LOSS_SHARE: number;
  LTV_EFFECTIVE_MONTHS: number;
  SPEND_ELASTICITY: number;
  BOOKING_ELASTICITY: number;
  FINANCE_ELASTICITY: number;
  ACQUISITION_ELASTICITY: number;
  CAC_ELASTICITY: number;
  ADVERSE_SELECTION_PER_PP: number;
  LOSS_PER_SCORE_POINT: number;
  VOLUME_PER_SCORE_POINT: number;
  USDINR: number;
}

export interface ScapiaDataset {
  meta: {
    title: string;
    generated: string;
    currency: string;
    usd_inr: number;
    months: string[];
    data_status: string;
    calibration: string[];
  };
  public_facts: {
    company: string;
    facts: { fact: string; source: string }[];
    note: string;
  };
  series: {
    months: string[];
    total_cards: number[];
    active_rate: number[];
    active_cards: number[];
    new_cards: number[];
    spend_per_active_inr: number[];
    booking_gmv_per_active_inr: number[];
    receivable_per_active_inr: number[];
    upi_share: number[];
    cost_to_serve_inr: number[];
    cac_inr: number[];
    headcount: number[];
    monthly_card_spend_cr: number[];
    unit_economics_per_active_card: UnitEconomicsPoint[];
  };
  monthly_pnl: MonthlyPnlPoint[];
  category_mix: {
    names: string[];
    share_by_month: number[][];
  };
  tier_share_by_month: Record<string, number>[];
  cities: CityData[];
  routes: RouteData[];
  funnel: FunnelPoint[];
  cohorts: CohortRetention[];
  spend_ramp: SpendRampCohort[];
  insights: InsightItem[];
  risk: {
    vintage_dpd90: VintageDpd[];
    by_tier: TierRisk[];
  };
  partner_network_mix: PartnerNetworkMix[];
  events: TimelineEvent[];
  whatif: {
    inputs: {
      reward_headline_pct: { min: number; max: number; step: number; default: number };
      approval_cutoff_score: { min: number; max: number; step: number; default: number };
    };
    constants: WhatIfConstants;
    series_used: string[];
    formulas: string[];
  };
  validation: {
    month: string;
    default: {
      reward_pct: number;
      cutoff: number;
      spend: number;
      revenue: number;
      reward_cost: number;
      credit_loss: number;
      contribution: number;
      cac: number;
      new_cards_12m: number;
      payback_months: number;
      value_created_12m_cr: number;
    };
    best_combo: {
      value_cr: number;
      reward_pct: number;
      cutoff: number;
    };
    reward_curve_at_cutoff_700: { reward_pct: number; value_created_12m_cr: number }[];
    cutoff_curve_at_reward_10: { cutoff: number; value_created_12m_cr: number }[];
  };
}

export interface KpiTile {
  id: 'active_cards' | 'monthly_spend' | 'revenue_per_card' | 'dpd30' | 'net_result' | 'runway';
  label: string;
  targetModule: 'acquire' | 'spend' | 'earn' | 'risk' | 'fund';
  targetSubview?: string;
  value: number;
  deltaPct: number;
  isNationalFallback: boolean;
  goodDirection: 'up' | 'down';
  format: 'count' | 'cr' | 'inr' | 'pct' | 'months';
}

export interface WhatIfResult {
  rewardPct: number;
  cutoff: number;
  spend: number;
  interchange: number;
  bookingRev: number;
  financeRev: number;
  feesRev: number;
  revenue: number;
  rewardCost: number;
  creditLoss: number;
  costToServe: number;
  contribution: number;
  cac: number;
  newCards12m: number;
  ltvPerNewCard: number;
  baseValueCr: number;
  cohortValueCr: number;
  valueCreated12mCr: number;
  paybackMonths: number;
}

export interface CitySnapshot {
  name: string;
  lat: number;
  lon: number;
  tier: 1 | 2 | 3;
  cards: number;
  activeCards: number;
  spendCr: number;
  spendPerActiveInr: number;
  contributionInr: number;
  dpd30Pct: number;
  newCards: number;
  growth6mPct: number;
  agedShare: number;
  receivableShare: number;
}

export interface RouteSnapshot {
  index: number;
  origin: string;
  destination: string;
  originLat: number;
  originLon: number;
  destLat: number;
  destLon: number;
  kind: 'international' | 'domestic';
  avgFareInr: number;
  shareOfFlights: number;
  bookings: number;
  shareAtMonth: number;
  monthlyBookings: number[];
}

export const AIRPORT_CODES: Record<string, string> = {
  Mumbai: 'BOM',
  'Delhi NCR': 'DEL',
  Bengaluru: 'BLR',
  Hyderabad: 'HYD',
  Chennai: 'MAA',
  Pune: 'PNQ',
  Kolkata: 'CCU',
  Ahmedabad: 'AMD',
  Jaipur: 'JAI',
  Lucknow: 'LKO',
  Chandigarh: 'IXC',
  Kochi: 'COK',
  Coimbatore: 'CJB',
  Indore: 'IDR',
  Nagpur: 'NAG',
  Bhubaneswar: 'BBI',
  Surat: 'STV',
  Visakhapatnam: 'VTZ',
  Bhopal: 'BHO',
  Vadodara: 'BDQ',
  Guwahati: 'GAU',
  Patna: 'PAT',
  Ranchi: 'IXR',
  Raipur: 'RPR',
  Dehradun: 'DED',
  Thiruvananthapuram: 'TRV',
  Mangaluru: 'IXE',
  Goa: 'GOI',
  Udaipur: 'UDR',
  Madurai: 'IXM',
  Dubai: 'DXB',
  Bangkok: 'BKK',
  Singapore: 'SIN',
  'Bali (Denpasar)': 'DPS',
  London: 'LHR',
  'Kuala Lumpur': 'KUL',
  'Maldives (Malé)': 'MLE',
  Tokyo: 'HND',
  Srinagar: 'SXR',
};

export async function loadScapiaData(): Promise<ScapiaDataset> {
  const res = await fetch(`${import.meta.env.BASE_URL}assets/aistudio/scapia_dashboard_data_030c8954.json`);
  if (!res.ok) {
    throw new Error(`Failed to load dataset (${res.status})`);
  }
  const data = (await res.json()) as ScapiaDataset;
  runValidationCheck(data);
  return data;
}

export function getBlendedDpd30(data: ScapiaDataset, m: number): number {
  const share = data.tier_share_by_month[m];
  const t1 = data.risk.by_tier.find((t) => t.tier === 1)?.dpd30_pct[m] ?? 0;
  const t2 = data.risk.by_tier.find((t) => t.tier === 2)?.dpd30_pct[m] ?? 0;
  const t3 = data.risk.by_tier.find((t) => t.tier === 3)?.dpd30_pct[m] ?? 0;
  return t1 * (share['1'] ?? 0) + t2 * (share['2'] ?? 0) + t3 * (share['3'] ?? 0);
}

export function getKpis(data: ScapiaDataset, m: number, cityName: string | null): KpiTile[] {
  const city = cityName ? data.cities.find((c) => c.name === cityName) ?? null : null;
  const prev = Math.max(0, m - 1);

  const activeArr = city ? city.series.active_cards : data.series.active_cards;
  const spendArr = city ? city.series.spend_cr : data.series.monthly_card_spend_cr;
  const revArr = data.series.unit_economics_per_active_card.map((u) => u.revenue);
  const dpdArr = city
    ? city.series.dpd30_pct
    : data.series.months.map((_, idx) => getBlendedDpd30(data, idx));
  const netArr = data.monthly_pnl.map((p) => p.net_result_cr);
  const runwayArr = data.monthly_pnl.map((p) => p.runway_months);

  const delta = (arr: number[]) => {
    const curr = arr[m];
    const prv = arr[prev];
    const pct = prv !== 0 ? ((curr - prv) / Math.abs(prv)) * 100 : 0;
    return { curr, pct };
  };

  const a = delta(activeArr);
  const s = delta(spendArr);
  const r = delta(revArr);
  const d = delta(dpdArr);
  const n = delta(netArr);
  const rw = delta(runwayArr);

  return [
    {
      id: 'active_cards',
      label: 'Active cards',
      targetModule: 'acquire',
      targetSubview: 'new_cards',
      value: a.curr,
      deltaPct: a.pct,
      isNationalFallback: false,
      goodDirection: 'up',
      format: 'count',
    },
    {
      id: 'monthly_spend',
      label: 'Monthly spend',
      targetModule: 'spend',
      targetSubview: 'mix',
      value: s.curr,
      deltaPct: s.pct,
      isNationalFallback: false,
      goodDirection: 'up',
      format: 'cr',
    },
    {
      id: 'revenue_per_card',
      label: 'Revenue / card',
      targetModule: 'earn',
      targetSubview: 'waterfall',
      value: r.curr,
      deltaPct: r.pct,
      isNationalFallback: Boolean(city),
      goodDirection: 'up',
      format: 'inr',
    },
    {
      id: 'dpd30',
      label: '30+ DPD',
      targetModule: 'risk',
      targetSubview: 'tiers',
      value: d.curr,
      deltaPct: d.pct,
      isNationalFallback: false,
      goodDirection: 'down',
      format: 'pct',
    },
    {
      id: 'net_result',
      label: 'Net result',
      targetModule: 'fund',
      targetSubview: 'pnl',
      value: n.curr,
      deltaPct: n.pct,
      isNationalFallback: Boolean(city),
      goodDirection: 'up',
      format: 'cr',
    },
    {
      id: 'runway',
      label: 'Cash runway',
      targetModule: 'fund',
      targetSubview: 'runway',
      value: rw.curr,
      deltaPct: rw.pct,
      isNationalFallback: Boolean(city),
      goodDirection: 'up',
      format: 'months',
    },
  ];
}

export interface VitalSign {
  id: 'active_cards' | 'monthly_spend' | 'contribution' | 'revenue_per_card' | 'dpd30' | 'runway';
  label: string;
  value: number;
  deltaPct: number;
  isNationalFallback: boolean;
  goodDirection: 'up' | 'down';
  format: 'count' | 'cr' | 'inr' | 'pct' | 'months';
  sparkline: number[];
}

export function getVitalSigns(
  data: ScapiaDataset,
  m: number,
  cityName: string | null
): VitalSign[] {
  const city = cityName ? data.cities.find((c) => c.name === cityName) ?? null : null;
  const prev = Math.max(0, m - 1);

  const activeArr = city ? city.series.active_cards : data.series.active_cards;
  const spendArr = city ? city.series.spend_cr : data.series.monthly_card_spend_cr;
  const contribArr = city
    ? city.series.contribution_per_active_inr
    : data.series.unit_economics_per_active_card.map((u) => u.contribution);
  const revArr = data.series.unit_economics_per_active_card.map((u) => u.revenue);
  const dpdArr = city
    ? city.series.dpd30_pct
    : data.series.months.map((_, idx) => getBlendedDpd30(data, idx));
  const runwayArr = data.monthly_pnl.map((p) => p.runway_months);

  const build = (
    id: VitalSign['id'],
    label: string,
    arr: number[],
    isNationalFallback: boolean,
    goodDirection: 'up' | 'down',
    format: VitalSign['format']
  ): VitalSign => {
    const curr = arr[m];
    const prv = arr[prev];
    const deltaPct = prv !== 0 ? ((curr - prv) / Math.abs(prv)) * 100 : 0;
    return {
      id,
      label,
      value: curr,
      deltaPct,
      isNationalFallback,
      goodDirection,
      format,
      sparkline: arr.slice(0, m + 1),
    };
  };

  return [
    build('active_cards', 'Active cards', activeArr, false, 'up', 'count'),
    build('monthly_spend', 'Monthly spend', spendArr, false, 'up', 'cr'),
    build('contribution', 'Contribution / active', contribArr, false, 'up', 'inr'),
    build('revenue_per_card', 'Revenue / active', revArr, Boolean(city), 'up', 'inr'),
    build('dpd30', '30+ DPD', dpdArr, false, 'down', 'pct'),
    build('runway', 'Cash runway', runwayArr, Boolean(city), 'up', 'months'),
  ];
}

export function getUnitEconomics(data: ScapiaDataset, m: number): UnitEconomicsPoint {
  return data.series.unit_economics_per_active_card[m];
}

export function getWhatIf(
  data: ScapiaDataset,
  m: number,
  rewardPct: number,
  cutoff: number
): WhatIfResult {
  const k = data.whatif.constants;
  const s = data.series;

  const baseSpend = s.spend_per_active_inr[m];
  const baseBookingGmv = s.booking_gmv_per_active_inr[m];
  const baseReceivable = s.receivable_per_active_inr[m];
  const upiShare = s.upi_share[m];
  const costToServe = s.cost_to_serve_inr[m];
  const baseCac = s.cac_inr[m];
  const baseNewCards = s.new_cards[m];
  const activeCards = s.active_cards[m];
  const activeRate = s.active_rate[m];

  const x = rewardPct / 10;
  const spend = baseSpend * Math.pow(x, k.SPEND_ELASTICITY);
  const interchange = spend * ((1 - upiShare) * k.IC_CARD + upiShare * k.IC_UPI);
  const bookingRev = baseBookingGmv * Math.pow(x, k.BOOKING_ELASTICITY) * k.TAKE_RATE;
  const financeRev = baseReceivable * k.FIN_SHARE_MONTHLY * Math.pow(x, k.FINANCE_ELASTICITY);
  const feesRev = k.FEES_INR;
  const revenue = interchange + bookingRev + financeRev + feesRev;

  const rewardCost =
    spend * (rewardPct / 100) * k.ELIG * (1 - k.BREAKAGE) * k.REDEMPTION_COST_RATIO;

  const lossMult =
    (1 + k.ADVERSE_SELECTION_PER_PP * (rewardPct - 10)) *
    (1 + (700 - cutoff) * k.LOSS_PER_SCORE_POINT);

  const creditLoss =
    baseReceivable *
    (spend / baseSpend) *
    (k.LOSS_RATE_ANNUAL / 12) *
    k.SCAPIA_LOSS_SHARE *
    lossMult;

  const contribution = revenue - rewardCost - creditLoss - costToServe;
  const cac = baseCac * Math.pow(10 / rewardPct, Math.abs(k.CAC_ELASTICITY));
  const newCards12m =
    baseNewCards *
    12 *
    Math.pow(x, k.ACQUISITION_ELASTICITY) *
    (1 + (700 - cutoff) * k.VOLUME_PER_SCORE_POINT);

  const ltvPerNewCard = activeRate * k.LTV_EFFECTIVE_MONTHS * contribution;
  const baseValueCr = (activeCards * 12 * contribution) / 1e7;
  const cohortValueCr = (newCards12m * (ltvPerNewCard - cac)) / 1e7;
  const valueCreated12mCr = baseValueCr + cohortValueCr;
  const paybackMonths = contribution > 0 ? cac / (activeRate * contribution) : 999;

  return {
    rewardPct,
    cutoff,
    spend,
    interchange,
    bookingRev,
    financeRev,
    feesRev,
    revenue,
    rewardCost,
    creditLoss,
    costToServe,
    contribution,
    cac,
    newCards12m,
    ltvPerNewCard,
    baseValueCr,
    cohortValueCr,
    valueCreated12mCr,
    paybackMonths,
  };
}

export function getRewardCurve(data: ScapiaDataset, m: number, cutoff: number): WhatIfResult[] {
  const { min, max, step } = data.whatif.inputs.reward_headline_pct;
  const pts: WhatIfResult[] = [];
  for (let r = min; r <= max + 1e-6; r += step) {
    pts.push(getWhatIf(data, m, Number(r.toFixed(1)), cutoff));
  }
  return pts;
}

export function getCutoffCurve(data: ScapiaDataset, m: number, rewardPct: number): WhatIfResult[] {
  const { min, max, step } = data.whatif.inputs.approval_cutoff_score;
  const pts: WhatIfResult[] = [];
  for (let c = min; c <= max + 1e-6; c += step) {
    pts.push(getWhatIf(data, m, rewardPct, Math.round(c)));
  }
  return pts;
}

export function getBestWhatIf(data: ScapiaDataset, m: number): WhatIfResult {
  const { min: rMin, max: rMax, step: rStep } = data.whatif.inputs.reward_headline_pct;
  const { min: cMin, max: cMax, step: cStep } = data.whatif.inputs.approval_cutoff_score;
  let best = getWhatIf(data, m, rMin, cMin);
  for (let r = rMin; r <= rMax + 1e-6; r += rStep) {
    for (let c = cMin; c <= cMax + 1e-6; c += cStep) {
      const res = getWhatIf(data, m, Number(r.toFixed(1)), Math.round(c));
      if (res.valueCreated12mCr > best.valueCreated12mCr) {
        best = res;
      }
    }
  }
  return best;
}

export function getCityAt(data: ScapiaDataset, m: number): CitySnapshot[] {
  const totalActive = data.cities.reduce((sum, c) => sum + c.series.active_cards[m], 0) || 1;
  return data.cities.map((c) => {
    const cards = c.series.cards[m];
    const activeCards = c.series.active_cards[m];
    const spendCr = c.series.spend_cr[m];
    const spendPerActiveInr = activeCards > 0 ? (spendCr * 1e7) / activeCards : 0;
    const prevIdx = Math.max(0, m - 6);
    const prevCards = c.series.cards[prevIdx];
    const growth6mPct = prevCards > 0 ? ((cards - prevCards) / prevCards) * 100 : 0;
    const recent6New = c.series.new_cards
      .slice(Math.max(0, m - 5), m + 1)
      .reduce((acc, v) => acc + v, 0);
    const agedShare = Math.max(0.08, Math.min(0.92, (cards - recent6New) / Math.max(1, cards)));

    return {
      name: c.name,
      lat: c.lat,
      lon: c.lon,
      tier: c.tier,
      cards,
      activeCards,
      spendCr,
      spendPerActiveInr,
      contributionInr: c.series.contribution_per_active_inr[m],
      dpd30Pct: c.series.dpd30_pct[m],
      newCards: c.series.new_cards[m],
      growth6mPct,
      agedShare,
      receivableShare: activeCards / totalActive,
    };
  });
}

export function getCityRanks(cities: CitySnapshot[], cityName: string) {
  const rankBy = (fn: (c: CitySnapshot) => number, asc = false) => {
    const sorted = [...cities].sort((a, b) => (asc ? fn(a) - fn(b) : fn(b) - fn(a)));
    return sorted.findIndex((c) => c.name === cityName) + 1;
  };
  return {
    cards: rankBy((c) => c.cards),
    spend: rankBy((c) => c.spendCr),
    contribution: rankBy((c) => c.contributionInr),
    dpd30: rankBy((c) => c.dpd30Pct, true), // 1 = lowest delinquency
    newCards: rankBy((c) => c.newCards),
  };
}

export function getRouteAt(data: ScapiaDataset, m: number): RouteSnapshot[] {
  const totalAtMonth = data.routes.reduce((sum, r) => sum + r.monthly_bookings[m], 0);
  const cityLookup = new Map(data.cities.map((c) => [c.name, c]));
  return data.routes.map((r, index) => {
    const originCity = cityLookup.get(r.origin);
    return {
      index,
      origin: r.origin,
      destination: r.destination,
      originLat: originCity?.lat ?? 20.5,
      originLon: originCity?.lon ?? 78.9,
      destLat: r.dest_lat,
      destLon: r.dest_lon,
      kind: r.kind,
      avgFareInr: r.avg_fare_inr,
      shareOfFlights: r.share_of_flights,
      bookings: r.monthly_bookings[m],
      shareAtMonth: totalAtMonth > 0 ? r.monthly_bookings[m] / totalAtMonth : 0,
      monthlyBookings: r.monthly_bookings,
    };
  });
}

export function getInsight(data: ScapiaDataset, id: string): InsightItem | undefined {
  return data.insights.find((item) => item.id === id);
}

const inFmt = new Intl.NumberFormat('en-IN');

export function formatIN(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '—';
  if (decimals === 0) return inFmt.format(Math.round(value));
  const fixed = value.toFixed(decimals);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = inFmt.format(Number(intPart));
  return `${formattedInt}.${decPart}`;
}

export function formatCr(value: number, decimals = 1): string {
  const sign = value < 0 ? '-' : '';
  return `${sign}₹ ${formatIN(Math.abs(value), decimals)} Cr`;
}

export function formatInr(value: number, decimals = 0): string {
  const sign = value < 0 ? '-' : '';
  return `${sign}₹${formatIN(Math.abs(value), decimals)}`;
}

export function formatMonthLabel(ym: string): string {
  const [year, month] = ym.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const idx = Number(month) - 1;
  return `${names[idx] ?? month} ${year}`;
}

export function formatMonthShort(ym: string): string {
  const [year, month] = ym.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const idx = Number(month) - 1;
  return `${names[idx] ?? month} '${year.slice(2)}`;
}

function runValidationCheck(data: ScapiaDataset): void {
  const m = 23;
  const def = getWhatIf(data, m, 10, 700);
  const best = getBestWhatIf(data, m);
  const expDef = data.validation.default;
  const expBest = data.validation.best_combo;

  const ok =
    Math.abs(def.contribution - expDef.contribution) < 0.2 &&
    Math.abs(def.cac - expDef.cac) < 1 &&
    Math.abs(def.paybackMonths - expDef.payback_months) < 0.2 &&
    Math.abs(def.valueCreated12mCr - expDef.value_created_12m_cr) < 0.3 &&
    Math.abs(best.valueCreated12mCr - expBest.value_cr) < 0.3 &&
    best.rewardPct === expBest.reward_pct &&
    best.cutoff === expBest.cutoff;

  if (!ok) {
    console.warn('[WhatIf Validation Mismatch]', {
      computedDefault: {
        contribution: def.contribution.toFixed(1),
        cac: def.cac.toFixed(0),
        payback: def.paybackMonths.toFixed(1),
        valueCr: def.valueCreated12mCr.toFixed(1),
      },
      expectedDefault: expDef,
      computedBest: {
        rewardPct: best.rewardPct,
        cutoff: best.cutoff,
        valueCr: best.valueCreated12mCr.toFixed(1),
      },
      expectedBest: expBest,
    });
  } else {
    console.info(
      `[Scapia Validation OK] 10%/700 => contrib ₹${def.contribution.toFixed(1)}, CAC ₹${Math.round(def.cac)}, payback ${def.paybackMonths.toFixed(1)}m, value ₹${def.valueCreated12mCr.toFixed(1)} Cr | Peak ${best.rewardPct}%/${best.cutoff} => ₹${best.valueCreated12mCr.toFixed(1)} Cr`
    );
  }
}
