import { ArrowLeft, MapPin } from 'lucide-react';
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

interface RouteDossierProps {
  data: ScapiaDataset;
  routeIndex: number;
  monthIndex: number;
  onClose: () => void;
  onSelectOriginCity: (city: string) => void;
  onChangeMonth: (idx: number) => void;
}

export default function RouteDossier({
  data,
  routeIndex,
  monthIndex,
  onClose,
  onSelectOriginCity,
  onChangeMonth,
}: RouteDossierProps) {
  const routes = getRouteAt(data, monthIndex);
  const route = routes[routeIndex];
  if (!route) return null;

  const activeCards = data.series.active_cards[monthIndex];
  const per1k = activeCards > 0 ? (route.bookings / activeCards) * 1000 : 0;
  const origCode = AIRPORT_CODES[route.origin] ?? route.origin;
  const destCode = AIRPORT_CODES[route.destination] ?? route.destination;

  return (
    <div className="flex h-full flex-col justify-between gap-2.5" data-testid="route-dossier">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--ivory-2)] hover:text-[var(--ivory)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to module</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectOriginCity(route.origin)}
            className="inline-flex items-center gap-1 rounded-[7px] border border-[var(--glass-line)] bg-[var(--space-2)]/70 px-2 py-0.5 text-[12px] text-[var(--ivory)] hover:border-[var(--violet-hi)]"
          >
            <MapPin className="h-3.5 w-3.5 text-[var(--violet-hi)]" />
            <span>{route.origin}</span>
          </button>
        </div>

        <div className="font-mono-num text-[12px] text-[var(--sunrise-b)]">
          {origCode} → {destCode} · {route.kind.toUpperCase()} CORRIDOR
        </div>
        <h1 className="font-serif-display text-[23px] leading-tight font-normal text-[var(--ivory)]">
          {route.origin} to {route.destination}
        </h1>
        <p className="mt-0.5 text-[12px] text-[var(--ivory-2)]">
          Modelled Scapia travel corridor · {formatMonthLabel(data.series.months[monthIndex])}
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
          <div className="rounded-[10px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 px-3 py-2">
            <div className="text-[var(--ivory-3)]">Monthly bookings</div>
            <div className="font-mono-num text-[18px] font-semibold text-[var(--ivory)]">
              {formatIN(route.bookings)}
            </div>
          </div>
          <div className="rounded-[10px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 px-3 py-2">
            <div className="text-[var(--ivory-3)]">Per 1k active cards</div>
            <div className="font-mono-num text-[18px] font-semibold text-[var(--mint)]">
              {per1k.toFixed(1)}
            </div>
          </div>
          <div className="rounded-[10px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 px-3 py-2">
            <div className="text-[var(--ivory-3)]">Average fare</div>
            <div className="font-mono-num text-[16px] font-semibold text-[var(--sunrise-b)]">
              {formatInr(route.avgFareInr)}
            </div>
          </div>
          <div className="rounded-[10px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 px-3 py-2">
            <div className="text-[var(--ivory-3)]">Flight share</div>
            <div className="font-mono-num text-[16px] font-semibold text-[var(--violet-hi)]">
              {(route.shareAtMonth * 100).toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      <Lines
        xLabels={data.series.months.map(formatMonthShort)}
        series={[
          {
            id: 'route_24m',
            label: `${origCode}→${destCode} monthly bookings`,
            color: 'var(--sunrise-a)',
            values: route.monthlyBookings,
            areaFade: true,
          },
        ]}
        formatY={(v) => formatIN(v)}
        activeIndex={monthIndex}
        onSelectIndex={onChangeMonth}
        height={176}
      />
    </div>
  );
}
