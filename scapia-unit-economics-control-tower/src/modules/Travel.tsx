import { DepartureBoard } from '../charts/DepartureBoard';
import { Lines } from '../charts/Lines';
import {
  AIRPORT_CODES,
  ScapiaDataset,
  formatIN,
  formatInr,
  formatMonthLabel,
  formatMonthShort,
  getRouteAt,
} from '../data';
import { ModuleHeader } from './ModuleHeader';

interface TravelProps {
  data: ScapiaDataset;
  subview: string;
  monthIndex: number;
  selectedRoute: number | null;
  onChangeSubview: (id: string) => void;
  onSelectRoute: (idx: number | null) => void;
  onChangeMonth: (idx: number) => void;
}

export default function Travel({
  data,
  subview,
  monthIndex,
  selectedRoute,
  onChangeSubview,
  onSelectRoute,
  onChangeMonth,
}: TravelProps) {
  const routes = getRouteAt(data, monthIndex);
  const activeCards = data.series.active_cards[monthIndex];
  const focused = selectedRoute !== null ? routes[selectedRoute] ?? routes[0] : routes[0];
  const totalBookings = routes.reduce((acc, r) => acc + r.bookings, 0);
  const origCode = AIRPORT_CODES[focused.origin] ?? focused.origin;
  const destCode = AIRPORT_CODES[focused.destination] ?? focused.destination;

  return (
    <div className="flex h-full flex-col justify-between gap-2" data-testid="module-travel">
      <div>
        <ModuleHeader
          title="Travel"
          subtitle={`Modelled Scapia bookings · ${formatMonthLabel(data.series.months[monthIndex])} · ${formatIN(totalBookings)} trips`}
          subviews={[
            { id: 'board', label: 'Departure board' },
            { id: 'detail', label: 'Route detail' },
          ]}
          activeSubview={subview}
          onSelectSubview={onChangeSubview}
        />

        {subview === 'board' && (
          <DepartureBoard
            routes={routes}
            activeCards={activeCards}
            monthIndex={monthIndex}
            selectedRoute={selectedRoute}
            onSelectRoute={(idx) => onSelectRoute(idx)}
          />
        )}

        {subview === 'detail' && (
          <div className="flex flex-col gap-2.5">
            <div className="rounded-[12px] border border-[var(--glass-line)] bg-[var(--space-2)]/65 p-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="font-mono-num text-[12px] text-[var(--sunrise-b)]">
                    {origCode} → {destCode} · {focused.kind.toUpperCase()}
                  </div>
                  <div className="text-[16px] font-semibold text-[var(--ivory)]">
                    {focused.origin} to {focused.destination}
                  </div>
                </div>
                <div className="text-right font-mono-num">
                  <div className="text-[16px] font-semibold text-[var(--ivory)]">
                    {formatIN(focused.bookings)}
                  </div>
                  <div className="text-[12px] text-[var(--ivory-3)]">bookings/mo</div>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 border-t border-[var(--grid-line)] pt-2 text-[12px]">
                <div>
                  <span className="text-[var(--ivory-3)]">Avg fare</span>
                  <div className="font-mono-num font-semibold text-[var(--ivory)]">
                    {formatInr(focused.avgFareInr)}
                  </div>
                </div>
                <div>
                  <span className="text-[var(--ivory-3)]">Route share</span>
                  <div className="font-mono-num font-semibold text-[var(--ivory)]">
                    {(focused.shareAtMonth * 100).toFixed(1)}%
                  </div>
                </div>
                <div>
                  <span className="text-[var(--ivory-3)]">Per 1k active</span>
                  <div className="font-mono-num font-semibold text-[var(--mint)]">
                    {((focused.bookings / Math.max(1, activeCards)) * 1000).toFixed(1)}
                  </div>
                </div>
              </div>
            </div>

            <Lines
              xLabels={data.series.months.map(formatMonthShort)}
              series={[
                {
                  id: 'route_bookings',
                  label: `${origCode}→${destCode} bookings`,
                  color: 'var(--sunrise-a)',
                  values: focused.monthlyBookings,
                  areaFade: true,
                },
              ]}
              formatY={(v) => formatIN(v)}
              activeIndex={monthIndex}
              onSelectIndex={onChangeMonth}
              height={178}
            />
          </div>
        )}
      </div>
    </div>
  );
}
