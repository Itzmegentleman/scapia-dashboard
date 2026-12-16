import { Heatmap } from '../charts/Heatmap';
import { Lines } from '../charts/Lines';
import { ScapiaDataset, getCityAt } from '../data';
import { LayoutMode } from '../navigation';
import { THEME } from '../theme';
import { ChapterFrame } from './ChapterFrame';

interface ChapterProps {
  data: ScapiaDataset;
  monthIndex: number;
  selectedCity: string | null;
  layoutMode?: LayoutMode;
}

export default function Chapter07({
  data,
  monthIndex,
  selectedCity,
  layoutMode = 'split',
}: ChapterProps) {
  const firstCohort = data.spend_ramp[0];
  const m1Pct = (firstCohort?.spend_per_card_vs_mature_by_month_on_book[0] ?? 0.43) * 100;
  const m12Pct = (firstCohort?.spend_per_card_vs_mature_by_month_on_book[11] ?? 0.96) * 100;

  const cities = getCityAt(data, monthIndex);
  const selectedObj = selectedCity ? cities.find((c) => c.name === selectedCity) : null;

  const headline = selectedObj
    ? `${(selectedObj.agedShare * 100).toFixed(0)}% of ${selectedObj.name} cards are seasoned (>6 months); national ramp hits ${m12Pct.toFixed(0)}% by M12`
    : `New cardholders start at ${m1Pct.toFixed(0)}% of mature spend in Month 1 and ramp to ${m12Pct.toFixed(0)}% by Month 12`;

  const summaryLine = `M9 spend retention across recent vintages: 64–70% of M0 baseline.`;

  const rampLines = [
    { idx: 0, color: THEME.brand600 },
    { idx: 3, color: THEME.travel },
    { idx: 5, color: THEME.good },
  ].filter((item) => data.spend_ramp[item.idx]);

  return (
    <ChapterFrame
      id="chapter-7"
      num="07"
      eyebrow="Cohort Retention"
      headline={headline}
      summaryLine={summaryLine}
      scopeLabel={selectedObj ? `${selectedObj.name} cohort age` : 'National cohorts'}
      layoutMode={layoutMode}
    >
      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Cohort Spend Retention Index (M0 = 1.00)
          </h3>
          <span className="text-[11px] font-medium text-slate-400">National</span>
        </div>
        <Heatmap
          colLabels={['M0', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12']}
          rows={data.cohorts.map((c) => ({
            label: c.cohort,
            values: c.spend_retention_index,
          }))}
          mode="retention"
          minVal={0.58}
          maxVal={1.06}
          formatCell={(v) => `${Math.round(v * 100)}%`}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Spend Ramp vs Mature Cardholder
          </h3>
          <span className="text-[11px] font-medium text-slate-400">By MOB</span>
        </div>
        <Lines
          xLabels={['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12']}
          height={225}
          yFormat={(v) => `${Math.round(v * 100)}%`}
          series={rampLines.map(({ idx, color }) => ({
            id: data.spend_ramp[idx].cohort,
            label: `${data.spend_ramp[idx].cohort} cohort`,
            color,
            values: data.spend_ramp[idx].spend_per_card_vs_mature_by_month_on_book,
          }))}
        />
      </div>
    </ChapterFrame>
  );
}
