import { Sparkline } from '../charts/Sparkline';
import {
  ScapiaDataset,
  VitalSign,
  formatCr,
  formatIN,
  formatInr,
  formatMonthLabel,
  getVitalSigns,
} from '../data';
import { LayoutMode } from '../navigation';
import { THEME } from '../theme';

interface OverviewProps {
  data: ScapiaDataset;
  monthIndex: number;
  selectedCity: string | null;
  layoutMode?: LayoutMode;
}

function formatVitalValue(v: VitalSign): string {
  switch (v.format) {
    case 'count':
      return formatIN(v.value);
    case 'cr':
      return formatCr(v.value, 1);
    case 'inr':
      return formatInr(v.value, 0);
    case 'pct':
      return `${v.value.toFixed(2)}%`;
    case 'months':
      return `${v.value.toFixed(1)} mo`;
  }
}

export default function Overview({
  data,
  monthIndex,
  selectedCity,
  layoutMode = 'split',
}: OverviewProps) {
  const vitals = getVitalSigns(data, monthIndex, selectedCity);
  const cityObj = selectedCity ? data.cities.find((c) => c.name === selectedCity) ?? null : null;
  const monthLabel = formatMonthLabel(data.series.months[monthIndex]);

  const contribSeries = cityObj
    ? cityObj.series.contribution_per_active_inr.slice(0, monthIndex + 1)
    : data.series.unit_economics_per_active_card.slice(0, monthIndex + 1).map((u) => u.contribution);

  const contribStart = contribSeries[0];
  const contribNow = contribSeries[contribSeries.length - 1];
  const contribDeltaPct = contribStart > 0 ? ((contribNow - contribStart) / contribStart) * 100 : 0;

  const isWide = layoutMode === 'focus-data';

  return (
    <section id="chapter-0" className="space-y-3.5">
      <div className="border-b border-slate-200/90 pb-2.5">
        <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-medium text-slate-500">
          <span className="font-mono-num font-semibold text-indigo-600">00</span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-slate-700">Portfolio Overview</span>
          <span aria-hidden="true">·</span>
          <span>
            {cityObj ? `${cityObj.name} (Tier ${cityObj.tier})` : 'National book'} · {monthLabel}
          </span>
        </div>
        <h2 className="mt-1 font-display text-[19px] leading-snug font-semibold tracking-tight text-slate-900 sm:text-[21px]">
          Unit Economics &amp; Portfolio Summary
        </h2>
      </div>

      <div className={isWide ? 'grid grid-cols-1 gap-3.5 lg:grid-cols-12' : 'space-y-3.5'}>
        {/* Hero contribution metric */}
        <div
          className={`rounded-xl border border-slate-200 bg-slate-50/90 p-4 ${
            isWide ? 'lg:col-span-7' : ''
          }`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <div className="text-[12px] font-medium text-slate-600">
                Monthly contribution / active card {cityObj ? `(${cityObj.name})` : '(national)'}
              </div>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="font-mono-num text-[30px] leading-none font-semibold tracking-tight text-slate-900 tabular-nums">
                  {formatInr(contribNow)}
                </span>
                <span className="font-mono-num text-[12px] font-semibold text-[var(--good-ink)] tabular-nums">
                  {contribDeltaPct >= 0 ? '+' : ''}
                  {contribDeltaPct.toFixed(0)}% since Jan 2025
                </span>
              </div>
            </div>
            <div className="w-full sm:w-44">
              <Sparkline values={contribSeries} color={THEME.brand600} height={38} />
            </div>
          </div>
          <p className="mt-2.5 text-[12.5px] leading-snug text-slate-600">
            {cityObj
              ? `${cityObj.name}: ${formatCr(cityObj.series.spend_cr[monthIndex], 1)} spend across ${formatIN(cityObj.series.active_cards[monthIndex])} active cards (${cityObj.series.dpd30_pct[monthIndex].toFixed(2)}% 30+ DPD).`
              : data.insights[0]?.text}
          </p>
        </div>

        {/* Key insights computed from JSON */}
        <ul
          className={`space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 ${
            isWide ? 'lg:col-span-5 flex flex-col justify-center' : ''
          }`}
        >
          {data.insights.slice(1, 4).map((ins) => (
            <li
              key={ins.id}
              className="flex items-start gap-2 text-[12px] leading-snug text-slate-600"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600" />
              <span>{ins.text}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Strict 2x3 / 3x2 Vital Signs Bento Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {vitals.map((v) => {
          const isPositiveDelta = v.deltaPct >= 0;
          const isGood = v.goodDirection === 'up' ? isPositiveDelta : !isPositiveDelta;
          return (
            <div
              key={v.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5"
            >
              <div>
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[11.5px] font-medium text-slate-600 truncate">
                    {v.label}
                  </span>
                  {v.isNationalFallback && (
                    <span className="text-[10.5px] font-medium text-slate-400">National</span>
                  )}
                </div>

                <div className="mt-1 font-mono-num text-[19px] leading-tight font-semibold tracking-tight text-slate-900 tabular-nums">
                  {formatVitalValue(v)}
                </div>

                <div
                  className={`mt-0.5 font-mono-num text-[11px] font-medium tabular-nums ${
                    isGood ? 'text-[var(--good-ink)]' : 'text-[var(--bad-ink)]'
                  }`}
                >
                  {v.deltaPct >= 0 ? '+' : ''}
                  {v.deltaPct.toFixed(1)}% MoM
                </div>
              </div>

              <div className="mt-2">
                <Sparkline
                  values={v.sparkline}
                  color={v.id === 'dpd30' ? THEME.warn : THEME.brand600}
                  height={28}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
