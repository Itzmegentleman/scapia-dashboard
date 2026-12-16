import { Funnel } from '../charts/Funnel';
import { HorizontalBars } from '../charts/HorizontalBars';
import { StackedArea } from '../charts/StackedArea';
import { ScapiaDataset, formatIN, formatInr, formatMonthLabel, getCityAt } from '../data';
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

export default function Chapter01({
  data,
  monthIndex,
  selectedCity,
  layoutMode = 'split',
  onSelectCity,
  onSelectMonth,
}: ChapterProps) {
  const totalCards = data.series.total_cards[monthIndex];
  const newCards = data.series.new_cards[monthIndex];
  const cac = data.series.cac_inr[monthIndex];
  const funnelPt = data.funnel[monthIndex];
  const tierNow = data.tier_share_by_month[monthIndex];
  const nonMetroPct = ((tierNow['2'] ?? 0) + (tierNow['3'] ?? 0)) * 100;
  const tierStart = data.tier_share_by_month[0];
  const nonMetroStartPct = ((tierStart['2'] ?? 0) + (tierStart['3'] ?? 0)) * 100;

  const cities = getCityAt(data, monthIndex);
  const topCities = [...cities].sort((a, b) => b.newCards - a.newCards).slice(0, 8);
  const selectedObj = selectedCity ? cities.find((c) => c.name === selectedCity) : null;

  const headline = selectedObj
    ? `${selectedObj.name} added ${formatIN(selectedObj.newCards)} cards in ${formatMonthLabel(data.series.months[monthIndex])}`
    : `${(totalCards / 1e6).toFixed(2)}M total cards; Tier-2 & Tier-3 share rose from ${nonMetroStartPct.toFixed(0)}% to ${nonMetroPct.toFixed(0)}%`;

  const summaryLine = `${formatIN(newCards)} approvals in ${formatMonthLabel(data.series.months[monthIndex])} · ${formatInr(cac)} CAC · ${(funnelPt.approval_rate * 100).toFixed(1)}% approval rate.`;

  return (
    <ChapterFrame
      id="chapter-1"
      num="01"
      eyebrow="Acquisition"
      headline={headline}
      summaryLine={summaryLine}
      scopeLabel={selectedObj ? `${selectedObj.name} selected` : 'National book'}
      layoutMode={layoutMode}
    >
      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Acquisition Funnel ({formatMonthLabel(funnelPt.month)})
          </h3>
          <span className="text-[11px] font-medium text-slate-400">National</span>
        </div>
        <Funnel point={funnelPt} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Issuance Share by City Tier
          </h3>
          <span className="text-[11px] font-medium text-slate-400">24M</span>
        </div>
        <StackedArea
          months={data.series.months}
          activeMonthIndex={monthIndex}
          onSelectMonth={onSelectMonth}
          height={210}
          series={[
            { name: 'Tier 1 metros', color: THEME.brand600, values: data.tier_share_by_month.map((t) => t['1'] ?? 0) },
            { name: 'Tier 2 cities', color: THEME.brand300, values: data.tier_share_by_month.map((t) => t['2'] ?? 0) },
            { name: 'Tier 3 towns', color: '#CBD5E1', values: data.tier_share_by_month.map((t) => t['3'] ?? 0) },
          ]}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3.5 lg:col-span-2">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Monthly New Cards by City
          </h3>
          <span className="text-[11px] font-medium text-slate-400">Top 8 hubs</span>
        </div>
        <HorizontalBars
          height={210}
          items={topCities.map((c) => ({
            id: c.name,
            label: `${c.name} · T${c.tier}`,
            value: c.newCards,
            formattedValue: `${formatIN(c.newCards)} (+${c.growth6mPct.toFixed(0)}%)`,
            color: c.tier === 1 ? THEME.brand600 : c.tier === 2 ? THEME.brand500 : THEME.brand300,
            active: selectedCity === c.name,
          }))}
          onSelect={(city) => onSelectCity(selectedCity === city ? null : city)}
        />
      </div>
    </ChapterFrame>
  );
}
