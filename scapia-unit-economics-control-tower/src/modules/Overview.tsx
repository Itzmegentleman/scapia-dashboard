import { ArrowUpRight, PlayCircle } from 'lucide-react';
import { BRIEFINGS } from '../briefings';
import { Sparkline } from '../charts/Sparkline';
import {
  ScapiaDataset,
  formatCr,
  formatIN,
  formatInr,
  formatMonthLabel,
  getInsight,
  getKpis,
  getUnitEconomics,
} from '../data';
import { BriefingId, ModuleId } from '../store';
import { ModuleHeader } from './ModuleHeader';

interface OverviewProps {
  data: ScapiaDataset;
  monthIndex: number;
  selectedCity: string | null;
  onNavigate: (module: ModuleId, subview?: string) => void;
  onStartBriefing: (id: BriefingId) => void;
}

export default function Overview({
  data,
  monthIndex,
  selectedCity,
  onNavigate,
  onStartBriefing,
}: OverviewProps) {
  const unit = getUnitEconomics(data, monthIndex);
  const prevUnit = getUnitEconomics(data, Math.max(0, monthIndex - 1));
  const delta = unit.contribution - prevUnit.contribution;
  const contribSeries = data.series.unit_economics_per_active_card.map((u) => u.contribution);
  const kpis = getKpis(data, monthIndex, selectedCity);
  const marginInsight = getInsight(data, 'margin_per_card');

  const formatTileVal = (val: number, fmt: string) => {
    if (fmt === 'count') return formatIN(val);
    if (fmt === 'cr') return formatCr(val);
    if (fmt === 'inr') return formatInr(val);
    if (fmt === 'pct') return `${val.toFixed(1)}%`;
    return `${val.toFixed(1)}m`;
  };

  return (
    <div className="flex h-full flex-col justify-between gap-2.5" data-testid="module-overview">
      <div>
        <ModuleHeader
          title="Command"
          subtitle={`Contribution per active card · ${formatMonthLabel(data.series.months[monthIndex])}`}
        />

        {/* Hero metric */}
        <div className="rounded-[14px] border border-[var(--glass-line)] bg-[var(--space-2)]/60 p-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="text-[12px] text-[var(--ivory-2)]">Contribution / active card</div>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span
                  className="font-serif-display text-[48px] leading-none font-normal tracking-tight text-[var(--ivory)] tabular-nums"
                  data-testid="hero-contribution"
                >
                  ₹{Math.round(unit.contribution)}
                </span>
                <span
                  className="font-mono-num text-[12px] font-semibold"
                  style={{ color: delta >= 0 ? 'var(--mint)' : 'var(--coral)' }}
                >
                  {delta >= 0 ? '+' : ''}
                  {delta.toFixed(1)} MoM
                </span>
              </div>
            </div>
            <Sparkline
              values={contribSeries}
              width={118}
              height={40}
              color="var(--mint)"
              activeIndex={monthIndex}
              className="h-10 w-[118px] shrink-0"
            />
          </div>
          {marginInsight && (
            <p className="mt-1.5 text-[12px] leading-snug text-[var(--ivory-2)]">
              {marginInsight.text}
            </p>
          )}
        </div>
      </div>

      {/* 6 Clickable Vital Signs (2x3 grid) */}
      <div className="grid grid-cols-2 gap-2" data-testid="overview-kpis">
        {kpis.map((tile) => {
          const isGood =
            tile.goodDirection === 'up' ? tile.deltaPct >= 0 : tile.deltaPct <= 0;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onNavigate(tile.targetModule, tile.targetSubview)}
              className="group flex flex-col justify-between rounded-[12px] border border-[var(--grid-line)] bg-[var(--space-2)]/45 px-2.5 py-2 text-left transition-colors hover:border-[var(--violet-hi)] hover:bg-[var(--space-2)]/85"
            >
              <div className="flex w-full items-center justify-between text-[12px] text-[var(--ivory-2)]">
                <span className="truncate">{tile.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-50 transition-opacity group-hover:opacity-100" />
              </div>
              <div className="mt-0.5 flex items-baseline justify-between gap-1">
                <span className="font-mono-num text-[15px] font-semibold text-[var(--ivory)]">
                  {formatTileVal(tile.value, tile.format)}
                </span>
                <span
                  className="font-mono-num text-[12px]"
                  style={{ color: isGood ? 'var(--mint)' : 'var(--coral)' }}
                >
                  {tile.deltaPct >= 0 ? '+' : ''}
                  {tile.deltaPct.toFixed(1)}%
                </span>
              </div>
              {tile.isNationalFallback && (
                <div className="text-[12px] text-[var(--ivory-3)]">National</div>
              )}
            </button>
          );
        })}
      </div>

      {/* 4 Guided Briefings */}
      <div>
        <div className="mb-1.5 text-[12px] font-semibold uppercase tracking-wider text-[var(--ivory-3)]">
          Guided briefings
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {BRIEFINGS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => onStartBriefing(b.id)}
              data-testid={`briefing-btn-${b.id}`}
              className="flex items-center gap-2 rounded-[10px] border border-[var(--grid-line)] bg-[var(--space-2)]/45 px-2.5 py-1.5 text-left hover:border-[var(--violet-hi)] hover:bg-[var(--space-2)]"
            >
              <PlayCircle className="h-4 w-4 shrink-0 text-[var(--violet-hi)]" />
              <span className="truncate text-[12px] font-medium text-[var(--ivory)]">
                {b.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
