import { Lines } from '../charts/Lines';
import { Waterfall } from '../charts/Waterfall';
import {
  ScapiaDataset,
  formatInr,
  formatMonthLabel,
  formatMonthShort,
  getUnitEconomics,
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

export default function Chapter04({
  data,
  monthIndex,
  selectedCity,
  layoutMode = 'split',
  onSelectMonth,
}: ChapterProps) {
  const unit = getUnitEconomics(data, monthIndex);
  const rewardSharePct = unit.revenue > 0 ? (unit.reward / unit.revenue) * 100 : 0;
  const cityObj = selectedCity ? data.cities.find((c) => c.name === selectedCity) ?? null : null;
  const cityContrib = cityObj ? cityObj.series.contribution_per_active_inr[monthIndex] : null;

  const headline = cityObj && cityContrib !== null
    ? `${cityObj.name} earns ${formatInr(cityContrib)}/active card vs ${formatInr(unit.contribution)} nationally`
    : `${formatInr(unit.contribution)} monthly contribution per active card; rewards take ${rewardSharePct.toFixed(0)}% of revenue`;

  const summaryLine = `${formatMonthLabel(data.series.months[monthIndex])}: ${formatInr(unit.interchange)} interchange + ${formatInr(unit.booking)} travel vs ${formatInr(unit.reward)} rewards + ${formatInr(unit.credit_loss)} credit loss.`;

  return (
    <ChapterFrame
      id="chapter-4"
      num="04"
      eyebrow="Unit Economics"
      headline={headline}
      summaryLine={summaryLine}
      scopeLabel={cityObj ? `${cityObj.name} · National waterfall` : 'National book'}
      layoutMode={layoutMode}
    >
      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Margin Waterfall ({formatMonthLabel(data.series.months[monthIndex])})
          </h3>
          <span className="text-[11px] font-medium text-slate-400">Per active card</span>
        </div>
        <Waterfall unit={unit} height={240} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Revenue, Reward Cost &amp; Net Contribution
          </h3>
          <span className="text-[11px] font-medium text-slate-400">
            {cityObj ? `${cityObj.name} + National` : 'National'}
          </span>
        </div>
        <Lines
          xLabels={data.series.months.map(formatMonthShort)}
          activeXIndex={monthIndex}
          onSelectX={onSelectMonth}
          height={230}
          yFormat={(v) => `₹${Math.round(v)}`}
          series={[
            {
              id: 'rev',
              label: 'Revenue / card',
              color: THEME.brand600,
              values: data.series.unit_economics_per_active_card.map((u) => u.revenue),
            },
            {
              id: 'rew',
              label: 'Reward cost',
              color: THEME.bad,
              values: data.series.unit_economics_per_active_card.map((u) => u.reward),
            },
            {
              id: 'contrib',
              label: 'National contribution',
              color: THEME.good,
              values: data.series.unit_economics_per_active_card.map((u) => u.contribution),
              area: true,
            },
            ...(cityObj
              ? [
                  {
                    id: 'city_contrib',
                    label: `${cityObj.name} contribution`,
                    color: THEME.travel,
                    values: cityObj.series.contribution_per_active_inr,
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
