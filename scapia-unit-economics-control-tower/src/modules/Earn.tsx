import { StackedArea } from '../charts/StackedArea';
import { Statement } from '../charts/Statement';
import { Waterfall } from '../charts/Waterfall';
import {
  ScapiaDataset,
  formatInr,
  formatMonthLabel,
  getInsight,
  getUnitEconomics,
} from '../data';
import { ModuleHeader } from './ModuleHeader';

interface EarnProps {
  data: ScapiaDataset;
  subview: string;
  monthIndex: number;
  onChangeSubview: (id: string) => void;
  onChangeMonth: (idx: number) => void;
}

export default function Earn({
  data,
  subview,
  monthIndex,
  onChangeSubview,
  onChangeMonth,
}: EarnProps) {
  const unit = getUnitEconomics(data, monthIndex);
  const rewardShareInsight = getInsight(data, 'reward_share');

  const revSeries = [
    {
      key: 'ic',
      label: 'Interchange',
      color: 'var(--violet-hi)',
      values: data.series.unit_economics_per_active_card.map((u) => u.interchange),
    },
    {
      key: 'bk',
      label: 'Travel take',
      color: 'var(--sunrise-b)',
      values: data.series.unit_economics_per_active_card.map((u) => u.booking),
    },
    {
      key: 'fin',
      label: 'Finance yield',
      color: 'var(--mint)',
      values: data.series.unit_economics_per_active_card.map((u) => u.finance),
    },
    {
      key: 'fee',
      label: 'Fees',
      color: 'var(--sky)',
      values: data.series.unit_economics_per_active_card.map((u) => u.fees),
    },
  ];

  const subtitle =
    subview === 'waterfall' && rewardShareInsight
      ? rewardShareInsight.text
      : `Unit economics per active card · ${formatMonthLabel(data.series.months[monthIndex])}`;

  return (
    <div className="flex h-full flex-col justify-between gap-2" data-testid="module-earn">
      <div>
        <ModuleHeader
          title="Earn"
          subtitle={subtitle}
          subviews={[
            { id: 'waterfall', label: 'Waterfall' },
            { id: 'statement', label: 'Statement' },
            { id: 'rev_mix', label: 'Revenue mix' },
          ]}
          activeSubview={subview}
          onSelectSubview={onChangeSubview}
        />

        {subview === 'waterfall' && <Waterfall unit={unit} height={225} />}

        {subview === 'statement' && (
          <Statement monthLabel={formatMonthLabel(data.series.months[monthIndex])} unit={unit} />
        )}

        {subview === 'rev_mix' && (
          <StackedArea
            months={data.series.months}
            series={revSeries}
            activeIndex={monthIndex}
            unitSuffix=" ₹"
            onSelectMonth={onChangeMonth}
            height={220}
          />
        )}
      </div>

      {subview !== 'statement' && (
        <div className="grid grid-cols-3 gap-2 rounded-[12px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 p-2.5 text-[12px]">
          <div>
            <div className="text-[var(--ivory-3)]">Gross rev / card</div>
            <div className="font-mono-num text-[15px] font-semibold text-[var(--violet-hi)]">
              {formatInr(unit.revenue, 1)}
            </div>
          </div>
          <div>
            <div className="text-[var(--ivory-3)]">Reward / rev</div>
            <div className="font-mono-num text-[15px] font-semibold text-[var(--coral)]">
              {((unit.reward / Math.max(1, unit.revenue)) * 100).toFixed(0)}%
            </div>
          </div>
          <div>
            <div className="text-[var(--ivory-3)]">Contribution</div>
            <div className="font-mono-num text-[15px] font-semibold text-[var(--mint)]">
              {formatInr(unit.contribution, 1)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
