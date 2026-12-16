import { ColumnBars } from '../charts/ColumnBars';
import { Funnel } from '../charts/Funnel';
import { StackedArea } from '../charts/StackedArea';
import {
  ScapiaDataset,
  formatIN,
  formatInr,
  formatMonthLabel,
  getInsight,
} from '../data';
import { ModuleHeader } from './ModuleHeader';

interface AcquireProps {
  data: ScapiaDataset;
  subview: string;
  monthIndex: number;
  onChangeSubview: (id: string) => void;
  onChangeMonth: (idx: number) => void;
}

export default function Acquire({
  data,
  subview,
  monthIndex,
  onChangeSubview,
  onChangeMonth,
}: AcquireProps) {
  const f = data.funnel[monthIndex];
  const tierNow = data.tier_share_by_month[monthIndex];
  const tierInsight = getInsight(data, 'tier_shift');

  const subtitle =
    subview === 'tier_shift'
      ? tierInsight?.text ?? 'Tier-2 and Tier-3 cards expanding share'
      : `Issuance & onboarding funnel · ${formatMonthLabel(data.series.months[monthIndex])}`;

  const tierSeries = [
    {
      key: 't1',
      label: 'Tier 1',
      color: 'var(--violet)',
      values: data.tier_share_by_month.map((t) => (t['1'] ?? 0) * 100),
    },
    {
      key: 't2',
      label: 'Tier 2',
      color: 'var(--violet-hi)',
      values: data.tier_share_by_month.map((t) => (t['2'] ?? 0) * 100),
    },
    {
      key: 't3',
      label: 'Tier 3',
      color: 'var(--mint)',
      values: data.tier_share_by_month.map((t) => (t['3'] ?? 0) * 100),
    },
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-2.5" data-testid="module-acquire">
      <div>
        <ModuleHeader
          title="Acquire"
          subtitle={subtitle}
          subviews={[
            { id: 'funnel', label: 'Funnel' },
            { id: 'new_cards', label: 'New cards' },
            { id: 'tier_shift', label: 'Tier shift' },
          ]}
          activeSubview={subview}
          onSelectSubview={onChangeSubview}
        />

        {subview === 'funnel' && <Funnel point={f} />}

        {subview === 'new_cards' && (
          <ColumnBars
            months={data.series.months}
            bars={data.series.new_cards}
            line={data.series.cac_inr}
            barLabel="New cards"
            lineLabel="CAC (₹)"
            formatBar={(v) => formatIN(v)}
            formatLine={(v) => formatInr(v)}
            activeIndex={monthIndex}
            onSelectMonth={onChangeMonth}
            height={210}
          />
        )}

        {subview === 'tier_shift' && (
          <StackedArea
            months={data.series.months}
            series={tierSeries}
            activeIndex={monthIndex}
            onSelectMonth={onChangeMonth}
            height={210}
          />
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-[12px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 p-2.5 text-[12px]">
        <div>
          <div className="text-[var(--ivory-3)]">New cards</div>
          <div className="font-mono-num text-[15px] font-semibold text-[var(--ivory)]">
            {formatIN(data.series.new_cards[monthIndex])}
          </div>
        </div>
        <div>
          <div className="text-[var(--ivory-3)]">Blended CAC</div>
          <div className="font-mono-num text-[15px] font-semibold text-[var(--sunrise-b)]">
            {formatInr(data.series.cac_inr[monthIndex])}
          </div>
        </div>
        <div>
          <div className="text-[var(--ivory-3)]">Tier-2 + Tier-3</div>
          <div className="font-mono-num text-[15px] font-semibold text-[var(--mint)]">
            {(((tierNow['2'] ?? 0) + (tierNow['3'] ?? 0)) * 100).toFixed(0)}%
          </div>
        </div>
      </div>
    </div>
  );
}
