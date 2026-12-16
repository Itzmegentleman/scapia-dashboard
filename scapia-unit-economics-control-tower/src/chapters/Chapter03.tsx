import { HorizontalBars } from '../charts/HorizontalBars';
import { Lines } from '../charts/Lines';
import {
  ScapiaDataset,
  formatIN,
  formatInr,
  formatMonthLabel,
  formatMonthShort,
  getRouteAt,
} from '../data';
import { LayoutMode } from '../navigation';
import { THEME } from '../theme';
import { ChapterFrame } from './ChapterFrame';

interface ChapterProps {
  data: ScapiaDataset;
  monthIndex: number;
  selectedCity: string | null;
  selectedRouteIndex: number | null;
  layoutMode?: LayoutMode;
  onSelectRoute: (idx: number | null) => void;
  onSelectMonth: (m: number) => void;
}

export default function Chapter03({
  data,
  monthIndex,
  selectedCity,
  selectedRouteIndex,
  layoutMode = 'split',
  onSelectRoute,
  onSelectMonth,
}: ChapterProps) {
  const routes = getRouteAt(data, monthIndex);
  const totalBookings = routes.reduce((acc, r) => acc + r.bookings, 0);
  const intlBookings = routes
    .filter((r) => r.kind === 'international')
    .reduce((acc, r) => acc + r.bookings, 0);
  const intlPct = totalBookings > 0 ? (intlBookings / totalBookings) * 100 : 0;

  const filtered = selectedCity
    ? routes.filter((r) => r.origin === selectedCity || r.destination === selectedCity)
    : routes;
  const displayRoutes = (filtered.length > 0 ? filtered : routes)
    .slice()
    .sort((a, b) => b.bookings - a.bookings);

  const activeRoute = selectedRouteIndex !== null ? routes[selectedRouteIndex] ?? null : null;

  const headline = activeRoute
    ? `${activeRoute.origin} → ${activeRoute.destination}: ${formatIN(activeRoute.bookings)} bookings at ${formatInr(activeRoute.avgFareInr)} avg fare`
    : `${formatIN(totalBookings)} monthly flight bookings; ${intlPct.toFixed(1)}% international corridors`;

  const summaryLine = `Travel fee income: ${formatInr(data.series.unit_economics_per_active_card[monthIndex].booking)}/active card in ${formatMonthLabel(data.series.months[monthIndex])} (6.1% marketplace take rate).`;

  const intlSeries = data.series.months.map((_, m) =>
    data.routes
      .filter((r) => r.kind === 'international')
      .reduce((sum, r) => sum + r.monthly_bookings[m], 0)
  );
  const domSeries = data.series.months.map((_, m) =>
    data.routes
      .filter((r) => r.kind === 'domestic')
      .reduce((sum, r) => sum + r.monthly_bookings[m], 0)
  );

  return (
    <ChapterFrame
      id="chapter-3"
      num="03"
      eyebrow="Corridor Mix"
      headline={headline}
      summaryLine={summaryLine}
      scopeLabel={activeRoute ? `${activeRoute.origin} → ${activeRoute.destination}` : selectedCity ?? '19 corridors'}
      layoutMode={layoutMode}
    >
      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Flight Booking Corridors ({displayRoutes.length})
          </h3>
          <span className="text-[11px] font-medium text-slate-400">Bookings · Avg fare</span>
        </div>
        <div className="max-h-[290px] overflow-y-auto panel-scroll pr-1">
          <HorizontalBars
            height={Math.max(220, displayRoutes.length * 24)}
            items={displayRoutes.map((r) => ({
              id: String(r.index),
              label: `${r.origin} → ${r.destination}`,
              value: r.bookings,
              formattedValue: `${formatIN(r.bookings)} · ${formatInr(r.avgFareInr)}`,
              color: r.kind === 'international' ? THEME.travel : THEME.brand600,
              active: selectedRouteIndex === r.index,
            }))}
            onSelect={(id) => {
              const idx = Number(id);
              onSelectRoute(selectedRouteIndex === idx ? null : idx);
            }}
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            International vs Domestic Bookings
          </h3>
          <span className="text-[11px] font-medium text-slate-400">Monthly</span>
        </div>
        <Lines
          xLabels={data.series.months.map(formatMonthShort)}
          activeXIndex={monthIndex}
          onSelectX={onSelectMonth}
          height={230}
          yFormat={(v) => formatIN(v)}
          series={[
            { id: 'intl', label: 'International corridors', color: THEME.travel, values: intlSeries, area: true },
            { id: 'dom', label: 'Domestic corridors', color: THEME.brand600, values: domSeries },
          ]}
        />
      </div>
    </ChapterFrame>
  );
}
