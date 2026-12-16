import { HorizontalBars } from '../charts/HorizontalBars';
import { Lines } from '../charts/Lines';
import { StackedArea } from '../charts/StackedArea';
import {
  ScapiaDataset,
  formatCr,
  formatInr,
  formatMonthLabel,
  formatMonthShort,
  getCityAt,
} from '../data';
import { LayoutMode } from '../navigation';
import { THEME } from '../theme';
import { ChapterFrame } from './ChapterFrame';

interface ChapterProps {
  data: ScapiaDataset;
  monthIndex: number;
  selectedCity: string | null;
  layoutMode?: LayoutMode;
  onSelectCity: (city: string | null) => void;
  onSelectMonth: (m: number) => void;
}

const CAT_COLORS = [
  '#0284C7', // Travel & airlines
  '#38BDF8', // Hotels & stays
  '#4F46E5', // Dining
  '#6366F1', // Groceries
  '#818CF8', // Shopping
  '#94A3B8', // Bills
  '#0D9488', // Scapia Pay UPI
  '#CBD5E1', // Other
];

export default function Chapter02({
  data,
  monthIndex,
  selectedCity,
  layoutMode = 'split',
  onSelectCity,
  onSelectMonth,
}: ChapterProps) {
  const totalSpendCr = data.series.monthly_card_spend_cr[monthIndex];
  const spendPerActive = data.series.spend_per_active_inr[monthIndex];
  const upiPct = data.series.upi_share[monthIndex] * 100;
  const cities = getCityAt(data, monthIndex);
  const selectedObj = selectedCity ? cities.find((c) => c.name === selectedCity) : null;
  const topSpendCities = [...cities].sort((a, b) => b.spendCr - a.spendCr).slice(0, 8);

  const headline = selectedObj
    ? `${selectedObj.name} generated ${formatCr(selectedObj.spendCr, 1)} spend (${formatInr(selectedObj.spendPerActiveInr)}/active)`
    : `${formatCr(totalSpendCr, 1)} monthly card spend; Scapia Pay UPI reached ${upiPct.toFixed(1)}% share`;

  const summaryLine = `${formatInr(spendPerActive)} spend / active card in ${formatMonthLabel(data.series.months[monthIndex])}.`;

  return (
    <ChapterFrame
      id="chapter-2"
      num="02"
      eyebrow="Spend & Categories"
      headline={headline}
      summaryLine={summaryLine}
      scopeLabel={selectedObj ? `${selectedObj.name} selected` : 'National book'}
      layoutMode={layoutMode}
    >
      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Merchant Category Mix
          </h3>
          <span className="text-[11px] font-medium text-slate-400">National</span>
        </div>
        <StackedArea
          months={data.series.months}
          activeMonthIndex={monthIndex}
          onSelectMonth={onSelectMonth}
          height={230}
          series={data.category_mix.names.map((name, cIdx) => ({
            name,
            color: CAT_COLORS[cIdx % CAT_COLORS.length],
            values: data.category_mix.share_by_month.map((row) => row[cIdx] ?? 0),
          }))}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Monthly Card Spend ({selectedObj ? selectedObj.name : 'National'})
          </h3>
          <span className="text-[11px] font-medium text-slate-400">
            {selectedObj ? selectedObj.name : 'National'}
          </span>
        </div>
        <Lines
          xLabels={data.series.months.map(formatMonthShort)}
          activeXIndex={monthIndex}
          onSelectX={onSelectMonth}
          height={215}
          yFormat={(v) => `₹${v.toFixed(0)} Cr`}
          series={[
            {
              id: 'spend_cr',
              label: selectedObj ? `${selectedObj.name} spend (₹ Cr)` : 'Monthly card spend (₹ Cr)',
              color: THEME.brand600,
              values: selectedObj
                ? data.cities.find((c) => c.name === selectedObj.name)!.series.spend_cr
                : data.series.monthly_card_spend_cr,
              area: true,
            },
          ]}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3.5 lg:col-span-2">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Monthly Spend by City
          </h3>
          <span className="text-[11px] font-medium text-slate-400">Top 8 hubs</span>
        </div>
        <HorizontalBars
          height={210}
          items={topSpendCities.map((c) => ({
            id: c.name,
            label: `${c.name} · T${c.tier}`,
            value: c.spendCr,
            formattedValue: formatCr(c.spendCr, 1),
            color: THEME.brand600,
            active: selectedCity === c.name,
          }))}
          onSelect={(city) => onSelectCity(selectedCity === city ? null : city)}
        />
      </div>
    </ChapterFrame>
  );
}
