import { Lines } from '../charts/Lines';
import { StackedArea } from '../charts/StackedArea';
import { ScapiaDataset, formatCr, formatInr, formatMonthLabel, formatMonthShort } from '../data';
import { ModuleHeader } from './ModuleHeader';

interface SpendProps {
  data: ScapiaDataset;
  subview: string;
  monthIndex: number;
  onChangeSubview: (id: string) => void;
  onChangeMonth: (idx: number) => void;
}

const CAT_COLORS = [
  'var(--sunrise-a)',
  'var(--sunrise-b)',
  'var(--violet-hi)',
  'var(--mint)',
  'var(--sky)',
  'var(--violet)',
  '#E07BE0',
  'var(--ivory-3)',
];

const SHORT_NAMES: Record<string, string> = {
  'Travel & airlines': 'Airlines',
  'Hotels & stays': 'Hotels',
  Dining: 'Dining',
  'Groceries & quick commerce': 'Groceries',
  'Shopping & e-commerce': 'Shopping',
  'Bills & utilities': 'Bills',
  'Scapia Pay (UPI credit)': 'Scapia Pay',
  Other: 'Other',
};

export default function Spend({
  data,
  subview,
  monthIndex,
  onChangeSubview,
  onChangeMonth,
}: SpendProps) {
  const mixSeries = data.category_mix.names.map((name, i) => ({
    key: `cat_${i}`,
    label: SHORT_NAMES[name] ?? name,
    color: CAT_COLORS[i % CAT_COLORS.length],
    values: data.category_mix.share_by_month.map((row) => (row[i] ?? 0) * 100),
  }));

  const xShort = data.series.months.map(formatMonthShort);
  const upiSharePct = data.series.upi_share[monthIndex] * 100;

  return (
    <div className="flex h-full flex-col justify-between gap-2.5" data-testid="module-spend">
      <div>
        <ModuleHeader
          title="Spend"
          subtitle={`Total card & UPI credit volume · ${formatMonthLabel(data.series.months[monthIndex])}`}
          subviews={[
            { id: 'mix', label: 'Category mix' },
            { id: 'per_card', label: 'Per card' },
          ]}
          activeSubview={subview}
          onSelectSubview={onChangeSubview}
        />

        {subview === 'mix' && (
          <StackedArea
            months={data.series.months}
            series={mixSeries}
            activeIndex={monthIndex}
            onSelectMonth={onChangeMonth}
            height={214}
          />
        )}

        {subview === 'per_card' && (
          <Lines
            xLabels={xShort}
            series={[
              {
                id: 'spend_active',
                label: 'Spend / active',
                color: 'var(--violet-hi)',
                values: data.series.spend_per_active_inr,
                areaFade: true,
              },
              {
                id: 'booking_gmv',
                label: 'Travel GMV',
                color: 'var(--sunrise-b)',
                values: data.series.booking_gmv_per_active_inr,
              },
            ]}
            formatY={(v) => formatInr(v)}
            activeIndex={monthIndex}
            onSelectIndex={onChangeMonth}
            height={214}
          />
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-[12px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 p-2.5 text-[12px]">
        <div>
          <div className="text-[var(--ivory-3)]">Monthly spend</div>
          <div className="font-mono-num text-[15px] font-semibold text-[var(--ivory)]">
            {formatCr(data.series.monthly_card_spend_cr[monthIndex], 0)}
          </div>
        </div>
        <div>
          <div className="text-[var(--ivory-3)]">Spend / active</div>
          <div className="font-mono-num text-[15px] font-semibold text-[var(--violet-hi)]">
            {formatInr(data.series.spend_per_active_inr[monthIndex])}
          </div>
        </div>
        <div>
          <div className="text-[var(--ivory-3)]">Scapia Pay UPI</div>
          <div className="font-mono-num text-[15px] font-semibold text-[var(--mint)]">
            {upiSharePct.toFixed(1)}%
          </div>
        </div>
      </div>
    </div>
  );
}
