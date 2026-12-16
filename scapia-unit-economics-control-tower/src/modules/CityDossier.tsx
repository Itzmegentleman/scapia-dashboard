import { ArrowLeft, Crosshair, Plane, X } from 'lucide-react';
import { Lines } from '../charts/Lines';
import {
  AIRPORT_CODES,
  ScapiaDataset,
  formatCr,
  formatIN,
  formatInr,
  formatMonthShort,
  getCityAt,
  getCityRanks,
  getRouteAt,
} from '../data';

interface CityDossierProps {
  data: ScapiaDataset;
  cityName: string;
  comparedCityName: string | null;
  monthIndex: number;
  onClose: () => void;
  onClearCompare: () => void;
  onFocusCity: () => void;
  onSelectRoute: (routeIdx: number) => void;
  onChangeMonth: (idx: number) => void;
}

export default function CityDossier({
  data,
  cityName,
  comparedCityName,
  monthIndex,
  onClose,
  onClearCompare,
  onFocusCity,
  onSelectRoute,
  onChangeMonth,
}: CityDossierProps) {
  const snapshots = getCityAt(data, monthIndex);
  const snap = snapshots.find((c) => c.name === cityName);
  const rawCity = data.cities.find((c) => c.name === cityName);
  const compareSnap = comparedCityName
    ? snapshots.find((c) => c.name === comparedCityName) ?? null
    : null;
  const compareRaw = comparedCityName
    ? data.cities.find((c) => c.name === comparedCityName) ?? null
    : null;

  if (!snap || !rawCity) return null;

  const ranks = getCityRanks(snapshots, cityName);
  const xShort = data.series.months.map(formatMonthShort);
  const departing = getRouteAt(data, monthIndex)
    .filter((r) => r.origin === cityName)
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 3);

  if (compareSnap && compareRaw) {
    const rows = [
      { label: 'Active cards', a: formatIN(snap.activeCards), b: formatIN(compareSnap.activeCards) },
      { label: 'Monthly spend', a: formatCr(snap.spendCr), b: formatCr(compareSnap.spendCr) },
      { label: 'Spend / active', a: formatInr(snap.spendPerActiveInr), b: formatInr(compareSnap.spendPerActiveInr) },
      { label: 'Contrib / card', a: formatInr(snap.contributionInr), b: formatInr(compareSnap.contributionInr) },
      { label: '30+ DPD', a: `${snap.dpd30Pct.toFixed(1)}%`, b: `${compareSnap.dpd30Pct.toFixed(1)}%` },
      { label: '6m card growth', a: `${snap.growth6mPct.toFixed(1)}%`, b: `${compareSnap.growth6mPct.toFixed(1)}%` },
    ];

    return (
      <div className="flex h-full flex-col justify-between gap-2" data-testid="city-compare-dossier">
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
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
              onClick={onClearCompare}
              className="inline-flex items-center gap-1 rounded-[7px] border border-[var(--glass-line)] px-2 py-0.5 text-[12px] text-[var(--ivory-2)] hover:text-[var(--ivory)]"
            >
              <span>Exit compare</span>
              <X className="h-3 w-3" />
            </button>
          </div>

          <h1 className="font-serif-display text-[22px] leading-tight font-normal text-[var(--ivory)]">
            {snap.name} <span className="text-[var(--ivory-3)]">vs</span> {compareSnap.name}
          </h1>
          <p className="mt-0.5 text-[12px] text-[var(--ivory-2)]">
            Tier {snap.tier} vs Tier {compareSnap.tier} · Side-by-side comparison
          </p>

          <div className="mt-2.5 overflow-hidden rounded-[12px] border border-[var(--glass-line)] bg-[var(--space-2)]/60">
            <div className="grid grid-cols-[1fr_92px_92px] border-b border-[var(--grid-line)] px-3 py-1.5 font-mono-num text-[12px] font-semibold">
              <span className="text-[var(--ivory-3)]">METRIC</span>
              <span className="truncate text-right text-[var(--violet-hi)]">{snap.name}</span>
              <span className="truncate text-right text-[var(--mint)]">{compareSnap.name}</span>
            </div>
            <div className="divide-y divide-[var(--grid-line)]">
              {rows.map((r) => (
                <div
                  key={r.label}
                  className="grid grid-cols-[1fr_92px_92px] px-3 py-1.5 text-[12px]"
                >
                  <span className="text-[var(--ivory-2)]">{r.label}</span>
                  <span className="text-right font-mono-num font-semibold text-[var(--ivory)]">
                    {r.a}
                  </span>
                  <span className="text-right font-mono-num font-semibold text-[var(--mint)]">
                    {r.b}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Lines
          xLabels={xShort}
          series={[
            {
              id: 'cityA',
              label: `${snap.name} spend`,
              color: 'var(--violet-hi)',
              values: rawCity.series.spend_cr,
              areaFade: true,
            },
            {
              id: 'cityB',
              label: `${compareSnap.name} spend`,
              color: 'var(--mint)',
              values: compareRaw.series.spend_cr,
            },
          ]}
          formatY={(v) => `₹${v.toFixed(0)}Cr`}
          activeIndex={monthIndex}
          onSelectIndex={onChangeMonth}
          height={155}
        />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between gap-2" data-testid="city-dossier">
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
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
            onClick={onFocusCity}
            className="inline-flex items-center gap-1 rounded-[7px] border border-[var(--glass-line)] bg-[var(--space-2)]/70 px-2 py-0.5 text-[12px] text-[var(--ivory)] hover:border-[var(--violet-hi)]"
          >
            <Crosshair className="h-3.5 w-3.5 text-[var(--violet-hi)]" />
            <span>Zoom in</span>
          </button>
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <h1 className="font-serif-display text-[24px] leading-tight font-normal text-[var(--ivory)]">
            {snap.name}
          </h1>
          <span className="font-mono-num text-[12px] text-[var(--violet-hi)]">
            Tier {snap.tier} · {AIRPORT_CODES[snap.name] ?? ''}
          </span>
        </div>
        <p className="mt-0.5 text-[12px] text-[var(--ivory-3)]">
          Shift-click a second city on the map to compare
        </p>

        {/* Rank Cards */}
        <div className="mt-2.5 grid grid-cols-2 gap-2 text-[12px]">
          <div className="rounded-[10px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 px-2.5 py-1.5">
            <div className="flex justify-between text-[var(--ivory-3)]">
              <span>Active cards</span>
              <span className="font-mono-num text-[var(--violet-hi)]">#{ranks.cards}/30</span>
            </div>
            <div className="font-mono-num text-[15px] font-semibold text-[var(--ivory)]">
              {formatIN(snap.activeCards)}
            </div>
          </div>

          <div className="rounded-[10px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 px-2.5 py-1.5">
            <div className="flex justify-between text-[var(--ivory-3)]">
              <span>Monthly spend</span>
              <span className="font-mono-num text-[var(--violet-hi)]">#{ranks.spend}/30</span>
            </div>
            <div className="font-mono-num text-[15px] font-semibold text-[var(--ivory)]">
              {formatCr(snap.spendCr)}
            </div>
          </div>

          <div className="rounded-[10px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 px-2.5 py-1.5">
            <div className="flex justify-between text-[var(--ivory-3)]">
              <span>Contrib / active</span>
              <span className="font-mono-num text-[var(--mint)]">#{ranks.contribution}/30</span>
            </div>
            <div className="font-mono-num text-[15px] font-semibold text-[var(--mint)]">
              {formatInr(snap.contributionInr)}
            </div>
          </div>

          <div className="rounded-[10px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 px-2.5 py-1.5">
            <div className="flex justify-between text-[var(--ivory-3)]">
              <span>30+ DPD</span>
              <span className="font-mono-num text-[var(--sunrise-b)]">#{ranks.dpd30}/30</span>
            </div>
            <div className="font-mono-num text-[15px] font-semibold text-[var(--ivory)]">
              {snap.dpd30Pct.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      <Lines
        xLabels={xShort}
        series={[
          {
            id: 'city_spend',
            label: 'Spend (₹ Cr)',
            color: 'var(--violet-hi)',
            values: rawCity.series.spend_cr,
            areaFade: true,
          },
          {
            id: 'city_contrib',
            label: 'Contrib (₹/10)',
            color: 'var(--mint)',
            values: rawCity.series.contribution_per_active_inr.map((v) => v / 10),
          },
        ]}
        formatY={(v) => v.toFixed(1)}
        activeIndex={monthIndex}
        onSelectIndex={onChangeMonth}
        height={145}
      />

      {departing.length > 0 && (
        <div className="rounded-[10px] border border-[var(--grid-line)] bg-[var(--space-2)]/50 p-2">
          <div className="mb-1 text-[12px] font-semibold text-[var(--ivory-3)]">
            Departing routes
          </div>
          <div className="flex flex-wrap gap-1.5">
            {departing.map((r) => (
              <button
                key={r.index}
                type="button"
                onClick={() => onSelectRoute(r.index)}
                className="inline-flex items-center gap-1 rounded-[7px] border border-[var(--glass-line)] bg-[var(--space-1)] px-2 py-0.5 text-[12px] text-[var(--ivory)] hover:border-[var(--sunrise-b)]"
              >
                <Plane className="h-3 w-3 text-[var(--sunrise-b)]" />
                <span>{r.destination}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
