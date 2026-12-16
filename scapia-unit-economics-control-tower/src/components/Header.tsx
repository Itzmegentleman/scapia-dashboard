import { Columns2, Maximize2, PanelRight, Play, Square } from 'lucide-react';
import {
  ScapiaDataset,
  formatIN,
  formatMonthLabel,
  getBlendedDpd30,
  getWhatIf,
} from '../data';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { LayoutMode } from '../navigation';

interface HeaderProps {
  data: ScapiaDataset;
  monthIndex: number;
  selectedCity: string | null;
  rewardPct: number;
  cutoff: number;
  activeChapter: number;
  layoutMode: LayoutMode;
  cinemaMode: boolean;
  cinemaProgress: number;
  onChangeLayoutMode: (mode: LayoutMode) => void;
  onToggleCinemaMode: () => void;
}

export function Header({
  data,
  monthIndex,
  selectedCity,
  rewardPct,
  cutoff,
  activeChapter,
  layoutMode,
  cinemaMode,
  cinemaProgress,
  onChangeLayoutMode,
  onToggleCinemaMode,
}: HeaderProps) {
  const cityObj = selectedCity ? data.cities.find((c) => c.name === selectedCity) ?? null : null;
  const activeCardsRaw = cityObj
    ? cityObj.series.active_cards[monthIndex]
    : data.series.active_cards[monthIndex];
  const spendCrRaw = cityObj
    ? cityObj.series.spend_cr[monthIndex]
    : data.series.monthly_card_spend_cr[monthIndex];
  const whatIfSim = getWhatIf(data, monthIndex, rewardPct, cutoff);
  const contribRaw =
    activeChapter === 5 && !cityObj
      ? whatIfSim.contribution
      : cityObj
        ? cityObj.series.contribution_per_active_inr[monthIndex]
        : data.series.unit_economics_per_active_card[monthIndex].contribution;
  const dpdRaw = cityObj
    ? cityObj.series.dpd30_pct[monthIndex]
    : getBlendedDpd30(data, monthIndex);

  const animActive = useAnimatedNumber(activeCardsRaw, 350);
  const animSpend = useAnimatedNumber(spendCrRaw, 350);
  const animContrib = useAnimatedNumber(contribRaw, 350);
  const animDpd = useAnimatedNumber(dpdRaw, 350);

  return (
    <header className="relative z-40 h-14 w-full shrink-0 border-b border-slate-800/90 bg-[#0B1424] text-slate-100">
      {cinemaMode && (
        <div
          className="absolute top-0 left-0 h-[2.5px] bg-sky-400 transition-[width] duration-150"
          style={{ width: `${Math.min(100, Math.max(0, cinemaProgress * 100))}%` }}
          aria-label="Demo tour progress"
        />
      )}

      <div className="flex h-full w-full items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand Zone */}
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm ring-1 ring-white/15">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M16.5 6.8C15.2 5.7 13.4 5.2 11.4 5.4C8.9 5.7 7.3 7.1 7.3 8.9C7.3 10.9 9.1 11.7 12.2 12.3C15.4 12.9 17.2 13.9 17.2 16.2C17.2 18.4 15.1 20 11.9 20C9.5 20 7.6 19.2 6.3 17.9"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="font-display text-[15px] font-semibold tracking-tight text-white whitespace-nowrap">
            Scapia Control Tower
          </span>
        </div>

        {/* Live KPI Ticker */}
        <div
          className="hidden xl:flex items-center gap-5 border-x border-slate-800/80 px-5 text-[12px]"
          data-testid="header-kpi-ticker"
        >
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="text-slate-400">{cityObj ? cityObj.name : 'Book'} · {formatMonthLabel(data.series.months[monthIndex])}</span>
          </div>
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="text-slate-400">Active</span>
            <span className="font-mono-num font-semibold text-slate-100">{formatIN(Math.round(animActive))}</span>
          </div>
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="text-slate-400">Spend</span>
            <span className="font-mono-num font-semibold text-slate-100">₹{animSpend.toFixed(1)} Cr</span>
          </div>
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="text-slate-400">Contrib</span>
            <span className={`font-mono-num font-semibold ${animContrib >= 130 ? 'text-emerald-400' : animContrib >= 100 ? 'text-sky-300' : 'text-amber-300'}`}>
              ₹{Math.round(animContrib)}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span className="text-slate-400">30+ DPD</span>
            <span className={`font-mono-num font-semibold ${animDpd >= 3.2 ? 'text-rose-400' : animDpd >= 2.4 ? 'text-amber-300' : 'text-slate-200'}`}>
              {animDpd.toFixed(2)}%
            </span>
          </div>
        </div>

        {/* Workspace Controls */}
        <div className="relative flex items-center gap-2 shrink-0">
          {/* Layout Mode Switcher */}
          <div
            className="hidden md:inline-flex items-center rounded-lg border border-slate-800 bg-slate-900/90 p-0.5"
            role="group"
            aria-label="Workspace layout mode"
          >
            <button
              type="button"
              onClick={() => onChangeLayoutMode('split')}
              data-testid="layout-split"
              className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-medium whitespace-nowrap transition ${
                layoutMode === 'split'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              <span>Split</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeLayoutMode('focus-data')}
              data-testid="layout-focus-data"
              className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-medium whitespace-nowrap transition ${
                layoutMode === 'focus-data'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <PanelRight className="h-3.5 w-3.5" />
              <span>Analytics</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeLayoutMode('stage-only')}
              data-testid="layout-stage-only"
              className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-medium whitespace-nowrap transition ${
                layoutMode === 'stage-only'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>3D Full</span>
            </button>
          </div>

          {/* Demo Tour Toggle */}
          <button
            type="button"
            onClick={onToggleCinemaMode}
            data-testid="demo-tour-btn"
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium whitespace-nowrap transition ${
              cinemaMode
                ? 'border-sky-500/70 bg-sky-500/15 text-sky-300'
                : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500'
            }`}
          >
            {cinemaMode ? (
              <Square className="h-3 w-3 fill-current" />
            ) : (
              <Play className="h-3 w-3 fill-current" />
            )}
            <span>{cinemaMode ? 'Stop Tour' : 'Demo Tour'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
