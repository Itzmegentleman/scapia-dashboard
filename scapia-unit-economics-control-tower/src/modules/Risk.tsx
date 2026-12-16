import { Lines } from '../charts/Lines';
import {
  ScapiaDataset,
  formatIN,
  formatMonthLabel,
  formatMonthShort,
  getBlendedDpd30,
  getCityAt,
} from '../data';
import { ModuleHeader } from './ModuleHeader';

interface RiskProps {
  data: ScapiaDataset;
  subview: string;
  monthIndex: number;
  selectedCity: string | null;
  onChangeSubview: (id: string) => void;
  onSelectCity: (name: string) => void;
  onChangeMonth: (idx: number) => void;
}

export default function Risk({
  data,
  subview,
  monthIndex,
  selectedCity,
  onChangeSubview,
  onSelectCity,
  onChangeMonth,
}: RiskProps) {
  const xShort = data.series.months.map(formatMonthShort);
  const t1 = data.risk.by_tier.find((t) => t.tier === 1)!;
  const t2 = data.risk.by_tier.find((t) => t.tier === 2)!;
  const t3 = data.risk.by_tier.find((t) => t.tier === 3)!;

  const cities = getCityAt(data, monthIndex);
  const hotspots = [...cities].sort((a, b) => b.dpd30Pct - a.dpd30Pct).slice(0, 8);
  const blended = getBlendedDpd30(data, monthIndex);
  const mobLabels = Array.from({ length: 12 }, (_, i) => `M${i + 1}`);

  return (
    <div className="flex h-full flex-col justify-between gap-2" data-testid="module-risk">
      <div>
        <ModuleHeader
          title="Risk"
          subtitle={`Credit delinquency & portfolio hotspots · ${formatMonthLabel(data.series.months[monthIndex])}`}
          subviews={[
            { id: 'tiers', label: 'Tiers' },
            { id: 'vintages', label: 'Vintages' },
            { id: 'hotspots', label: 'Hotspots' },
          ]}
          activeSubview={subview}
          onSelectSubview={onChangeSubview}
        />

        {subview === 'tiers' && (
          <Lines
            xLabels={xShort}
            series={[
              { id: 't3', label: 'Tier 3 30+', color: 'var(--coral)', values: t3.dpd30_pct },
              { id: 't2', label: 'Tier 2 30+', color: 'var(--sunrise-b)', values: t2.dpd30_pct },
              { id: 't1', label: 'Tier 1 30+', color: 'var(--violet-hi)', values: t1.dpd30_pct },
            ]}
            formatY={(v) => `${v.toFixed(1)}%`}
            activeIndex={monthIndex}
            onSelectIndex={onChangeMonth}
            height={210}
          />
        )}

        {subview === 'vintages' && (
          <Lines
            xLabels={mobLabels}
            series={data.risk.vintage_dpd90.map((v, idx) => ({
              id: v.cohort,
              label: v.cohort,
              color:
                idx === 0
                  ? 'var(--violet)'
                  : idx === 1
                    ? 'var(--violet-hi)'
                    : idx === 2
                      ? 'var(--sunrise-b)'
                      : 'var(--coral)',
              values: v.cum_dpd90_pct_by_mob.slice(0, 12),
            }))}
            formatY={(v) => `${v.toFixed(1)}%`}
            height={210}
          />
        )}

        {subview === 'hotspots' && (
          <div
            className="overflow-hidden rounded-[12px] border border-[var(--glass-line)] bg-[var(--space-2)]/60"
            data-testid="risk-hotspots-table"
          >
            <div className="grid grid-cols-[1fr_54px_76px_64px] border-b border-[var(--grid-line)] px-3 py-1.5 font-mono-num text-[12px] text-[var(--ivory-3)]">
              <span>CITY</span>
              <span>TIER</span>
              <span className="text-right">ACTIVE</span>
              <span className="text-right">30+ DPD</span>
            </div>
            <div className="divide-y divide-[var(--grid-line)]">
              {hotspots.map((c) => {
                const isSel = selectedCity === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => onSelectCity(c.name)}
                    className={`grid w-full grid-cols-[1fr_54px_76px_64px] items-center px-3 py-1.5 text-left text-[12px] transition-colors ${
                      isSel ? 'bg-[var(--violet)]/25' : 'hover:bg-[var(--space-2)]'
                    }`}
                  >
                    <span className="truncate font-medium text-[var(--ivory)]">{c.name}</span>
                    <span className="font-mono-num text-[var(--ivory-3)]">T{c.tier}</span>
                    <span className="text-right font-mono-num text-[var(--ivory-2)]">
                      {formatIN(c.activeCards)}
                    </span>
                    <span
                      className="text-right font-mono-num font-semibold"
                      style={{ color: c.dpd30Pct >= 3.3 ? 'var(--coral)' : 'var(--sunrise-b)' }}
                    >
                      {c.dpd30Pct.toFixed(1)}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-[12px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 p-2.5 text-[12px]">
        <div>
          <div className="text-[var(--ivory-3)]">Blended 30+ DPD</div>
          <div className="font-mono-num text-[15px] font-semibold text-[var(--sunrise-b)]">
            {blended.toFixed(2)}%
          </div>
        </div>
        <div>
          <div className="text-[var(--ivory-3)]">Tier 1 30+</div>
          <div className="font-mono-num text-[15px] font-semibold text-[var(--violet-hi)]">
            {t1.dpd30_pct[monthIndex].toFixed(1)}%
          </div>
        </div>
        <div>
          <div className="text-[var(--ivory-3)]">Tier 3 30+</div>
          <div className="font-mono-num text-[15px] font-semibold text-[var(--coral)]">
            {t3.dpd30_pct[monthIndex].toFixed(1)}%
          </div>
        </div>
      </div>
    </div>
  );
}
