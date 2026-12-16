import { Heatmap } from '../charts/Heatmap';
import { Lines } from '../charts/Lines';
import {
  ScapiaDataset,
  formatMonthLabel,
  formatMonthShort,
  getBlendedDpd30,
} from '../data';
import { LayoutMode } from '../navigation';
import { THEME } from '../theme';
import { ChapterFrame } from './ChapterFrame';

interface ChapterProps {
  data: ScapiaDataset;
  monthIndex: number;
  selectedCity: string | null;
  layoutMode?: LayoutMode;
  onSelectMonth: (m: number) => void;
}

export default function Chapter06({
  data,
  monthIndex,
  selectedCity,
  layoutMode = 'split',
  onSelectMonth,
}: ChapterProps) {
  const blended30 = getBlendedDpd30(data, monthIndex);
  const t1 = data.risk.by_tier.find((t) => t.tier === 1)!;
  const t2 = data.risk.by_tier.find((t) => t.tier === 2)!;
  const t3 = data.risk.by_tier.find((t) => t.tier === 3)!;
  const ratio = t1.dpd30_pct[monthIndex] > 0 ? t3.dpd30_pct[monthIndex] / t1.dpd30_pct[monthIndex] : 1;

  const cityObj = selectedCity ? data.cities.find((c) => c.name === selectedCity) ?? null : null;

  const headline = cityObj
    ? `${cityObj.name} carries ${cityObj.series.dpd30_pct[monthIndex].toFixed(2)}% 30+ DPD vs ${blended30.toFixed(2)}% nationally`
    : `Blended 30+ DPD stands at ${blended30.toFixed(2)}%; Tier-3 runs ${ratio.toFixed(2)}× Tier-1`;

  const summaryLine = `Tier-1 metros: ${t1.dpd30_pct[monthIndex].toFixed(2)}% 30+ DPD vs Tier-2 (${t2.dpd30_pct[monthIndex].toFixed(2)}%) and Tier-3 (${t3.dpd30_pct[monthIndex].toFixed(2)}%) in ${formatMonthLabel(data.series.months[monthIndex])}.`;

  return (
    <ChapterFrame
      id="chapter-6"
      num="06"
      eyebrow="Portfolio Risk"
      headline={headline}
      summaryLine={summaryLine}
      scopeLabel={cityObj ? `${cityObj.name} · Tier ${cityObj.tier}` : 'National risk book'}
      layoutMode={layoutMode}
    >
      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Cumulative 90+ DPD by Origination Vintage
          </h3>
          <span className="text-[11px] font-medium text-slate-400">% by MOB</span>
        </div>
        <Heatmap
          colLabels={['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12']}
          rows={data.risk.vintage_dpd90.map((v) => ({
            label: v.cohort,
            values: v.cum_dpd90_pct_by_mob,
          }))}
          mode="risk"
          minVal={0.3}
          maxVal={1.95}
          formatCell={(v) => `${v.toFixed(2)}%`}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            30+ DPD by City Tier
          </h3>
          <span className="text-[11px] font-medium text-slate-400">
            {cityObj ? `${cityObj.name} + Tiers` : 'National tiers'}
          </span>
        </div>
        <Lines
          xLabels={data.series.months.map(formatMonthShort)}
          activeXIndex={monthIndex}
          onSelectX={onSelectMonth}
          height={225}
          yFormat={(v) => `${v.toFixed(2)}%`}
          series={[
            { id: 't1', label: 'Tier 1 metros', color: THEME.brand600, values: t1.dpd30_pct },
            { id: 't2', label: 'Tier 2 cities', color: THEME.warn, values: t2.dpd30_pct },
            { id: 't3', label: 'Tier 3 towns', color: THEME.bad, values: t3.dpd30_pct },
            ...(cityObj
              ? [
                  {
                    id: 'city',
                    label: `${cityObj.name} (Tier ${cityObj.tier})`,
                    color: THEME.travel,
                    values: cityObj.series.dpd30_pct,
                    dashed: true,
                  },
                ]
              : []),
          ]}
        />
      </div>
    </ChapterFrame>
  );
}
