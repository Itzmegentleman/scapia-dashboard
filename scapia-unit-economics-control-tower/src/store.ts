import { useCallback, useEffect, useState } from 'react';
import { ThemeMode } from './theme';

export type ModuleId =
  | 'overview'
  | 'acquire'
  | 'spend'
  | 'travel'
  | 'earn'
  | 'reward'
  | 'risk'
  | 'retain'
  | 'fund';

export type BriefingId = 'growth' | 'reward' | 'risk' | 'funding';

export interface AppState {
  module: ModuleId;
  subview: string;
  monthIndex: number;
  theme: ThemeMode;
  selectedCity: string | null;
  comparedCity: string | null;
  selectedRoute: number | null;
  rewardPct: number;
  cutoff: number;
  briefing: BriefingId | null;
  sheetCollapsed: boolean;
  isPlaying: boolean;
  commandOpen: boolean;
  sourcesOpen: boolean;
  cityFocusNonce: number;
  resetNonce: number;
}

export const MODULE_DEFAULT_SUBVIEW: Record<ModuleId, string> = {
  overview: 'command',
  acquire: 'funnel',
  spend: 'mix',
  travel: 'board',
  earn: 'waterfall',
  reward: 'curve',
  risk: 'tiers',
  retain: 'ramp',
  fund: 'runway',
};

export interface ModuleMeta {
  id: ModuleId;
  index: number;
  label: string;
  shortLabel: string;
  subviews: { id: string; label: string }[];
  lensTitle: string;
  lensHeight: string;
  lensColor: string;
  ticks: { label: string; colorVar: string }[];
}

export const MODULES: ModuleMeta[] = [
  {
    id: 'overview',
    index: 1,
    label: 'Overview',
    shortLabel: 'Overview',
    subviews: [],
    lensTitle: 'National footprint',
    lensHeight: 'Hex height = active cards',
    lensColor: 'Color = city tier',
    ticks: [
      { label: 'Tier 1', colorVar: 'var(--violet)' },
      { label: 'Tier 2', colorVar: 'var(--violet-hi)' },
      { label: 'Tier 3', colorVar: 'var(--ivory-3)' },
    ],
  },
  {
    id: 'acquire',
    index: 2,
    label: 'Acquire',
    shortLabel: 'Acquire',
    subviews: [
      { id: 'funnel', label: 'Funnel' },
      { id: 'new_cards', label: 'New cards' },
      { id: 'tier_shift', label: 'Tier shift' },
    ],
    lensTitle: 'New card issuance',
    lensHeight: 'Hex height = new cards',
    lensColor: 'Pulse = issuance growth',
    ticks: [
      { label: 'Base', colorVar: 'var(--violet)' },
      { label: 'Expanding', colorVar: 'var(--mint)' },
    ],
  },
  {
    id: 'spend',
    index: 3,
    label: 'Spend',
    shortLabel: 'Spend',
    subviews: [
      { id: 'mix', label: 'Category mix' },
      { id: 'per_card', label: 'Per card' },
    ],
    lensTitle: 'Monthly card spend',
    lensHeight: 'Hex height = spend (₹ Cr)',
    lensColor: 'Ramp = spend / active',
    ticks: [
      { label: '₹12k', colorVar: 'var(--ivory-3)' },
      { label: '₹15k', colorVar: 'var(--violet)' },
      { label: '₹18k+', colorVar: 'var(--violet-hi)' },
    ],
  },
  {
    id: 'travel',
    index: 4,
    label: 'Travel',
    shortLabel: 'Travel',
    subviews: [
      { id: 'board', label: 'Departure board' },
      { id: 'detail', label: 'Route detail' },
    ],
    lensTitle: 'Great-circle corridors',
    lensHeight: 'Width & aircraft = bookings',
    lensColor: 'Sunrise = route flow',
    ticks: [
      { label: 'Domestic', colorVar: 'var(--sky)' },
      { label: 'Intl corridor', colorVar: 'var(--sunrise-a)' },
      { label: 'Peak route', colorVar: 'var(--sunrise-b)' },
    ],
  },
  {
    id: 'earn',
    index: 5,
    label: 'Earn',
    shortLabel: 'Earn',
    subviews: [
      { id: 'waterfall', label: 'Waterfall' },
      { id: 'statement', label: 'Statement' },
      { id: 'rev_mix', label: 'Revenue mix' },
    ],
    lensTitle: 'Unit margin per card',
    lensHeight: 'Hex height = active cards',
    lensColor: 'Color = contribution / card',
    ticks: [
      { label: '<₹60', colorVar: 'var(--coral)' },
      { label: '₹110', colorVar: 'var(--sunrise-b)' },
      { label: '>₹160', colorVar: 'var(--mint)' },
    ],
  },
  {
    id: 'reward',
    index: 6,
    label: 'Reward Lab',
    shortLabel: 'Reward',
    subviews: [
      { id: 'curve', label: 'Value curve' },
      { id: 'impact', label: 'Per-card impact' },
      { id: 'cutoff', label: 'Cut-off' },
    ],
    lensTitle: 'What-if projection',
    lensHeight: 'Hex + ghost = projected shift',
    lensColor: 'Mint = gain · Coral = loss',
    ticks: [
      { label: 'Loss', colorVar: 'var(--coral)' },
      { label: 'Base', colorVar: 'var(--violet)' },
      { label: 'Gain', colorVar: 'var(--mint)' },
    ],
  },
  {
    id: 'risk',
    index: 7,
    label: 'Risk',
    shortLabel: 'Risk',
    subviews: [
      { id: 'tiers', label: 'Tiers' },
      { id: 'vintages', label: 'Vintages' },
      { id: 'hotspots', label: 'Hotspots' },
    ],
    lensTitle: 'Delinquency & hotspots',
    lensHeight: 'Hex height = receivables',
    lensColor: 'Columns = worst 5 30+ DPD',
    ticks: [
      { label: '≤2.0%', colorVar: 'var(--violet-hi)' },
      { label: '2.8%', colorVar: 'var(--sunrise-b)' },
      { label: '≥3.8%', colorVar: 'var(--coral)' },
    ],
  },
  {
    id: 'retain',
    index: 8,
    label: 'Retain',
    shortLabel: 'Retain',
    subviews: [
      { id: 'ramp', label: 'Spend ramp' },
      { id: 'retention', label: 'Retention' },
    ],
    lensTitle: 'Cohort maturity',
    lensHeight: 'Hex height = cards >6m old',
    lensColor: 'Violet ramp = seasoning',
    ticks: [
      { label: 'Young', colorVar: 'var(--ivory-3)' },
      { label: 'Ramping', colorVar: 'var(--violet)' },
      { label: 'Mature', colorVar: 'var(--violet-hi)' },
    ],
  },
  {
    id: 'fund',
    index: 9,
    label: 'Fund',
    shortLabel: 'Fund',
    subviews: [
      { id: 'runway', label: 'Cash & runway' },
      { id: 'pnl', label: 'P&L' },
      { id: 'partners', label: 'Partners' },
    ],
    lensTitle: 'Bank partner issuance',
    lensHeight: 'Hex height = active cards',
    lensColor: 'Split = Federal / BOB / Axis',
    ticks: [
      { label: 'Federal', colorVar: 'var(--violet)' },
      { label: 'BOBCARD', colorVar: 'var(--violet-hi)' },
      { label: 'Axis', colorVar: 'var(--sky)' },
    ],
  },
];

export const INITIAL_STATE: AppState = {
  module: 'overview',
  subview: 'command',
  monthIndex: 23,
  theme: 'night',
  selectedCity: null,
  comparedCity: null,
  selectedRoute: null,
  rewardPct: 10,
  cutoff: 700,
  briefing: null,
  sheetCollapsed: false,
  isPlaying: false,
  commandOpen: false,
  sourcesOpen: false,
  cityFocusNonce: 0,
  resetNonce: 0,
};

export function useControlTowerStore() {
  const [state, setState] = useState<AppState>(INITIAL_STATE);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  const setModule = useCallback((module: ModuleId, subview?: string) => {
    setState((prev) => ({
      ...prev,
      module,
      subview: subview ?? MODULE_DEFAULT_SUBVIEW[module],
      sheetCollapsed: false,
    }));
  }, []);

  const setSubview = useCallback((subview: string) => {
    setState((prev) => ({ ...prev, subview }));
  }, []);

  const setMonthIndex = useCallback((monthIndex: number) => {
    setState((prev) => ({ ...prev, monthIndex }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'night' ? 'day' : 'night' }));
  }, []);

  const selectCity = useCallback((city: string | null, options?: { focus?: boolean; compare?: boolean }) => {
    setState((prev) => {
      if (options?.compare && city && prev.selectedCity && prev.selectedCity !== city) {
        return {
          ...prev,
          comparedCity: prev.comparedCity === city ? null : city,
          selectedRoute: null,
          sheetCollapsed: false,
        };
      }
      if (city === null) {
        return { ...prev, selectedCity: null, comparedCity: null };
      }
      const toggled = prev.selectedCity === city && !options?.focus ? null : city;
      return {
        ...prev,
        selectedCity: toggled,
        comparedCity: toggled ? prev.comparedCity : null,
        selectedRoute: null,
        sheetCollapsed: false,
        cityFocusNonce: options?.focus ? prev.cityFocusNonce + 1 : prev.cityFocusNonce,
      };
    });
  }, []);

  const selectRoute = useCallback((routeIndex: number | null) => {
    setState((prev) => ({
      ...prev,
      selectedRoute: routeIndex,
      selectedCity: routeIndex !== null ? null : prev.selectedCity,
      comparedCity: routeIndex !== null ? null : prev.comparedCity,
      sheetCollapsed: false,
    }));
  }, []);

  const setWhatIf = useCallback((rewardPct: number, cutoff: number) => {
    setState((prev) => ({ ...prev, rewardPct, cutoff }));
  }, []);

  const resetAll = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedCity: null,
      comparedCity: null,
      selectedRoute: null,
      briefing: null,
      resetNonce: prev.resetNonce + 1,
    }));
  }, []);

  return {
    state,
    setState,
    setModule,
    setSubview,
    setMonthIndex,
    toggleTheme,
    selectCity,
    selectRoute,
    setWhatIf,
    resetAll,
  };
}
