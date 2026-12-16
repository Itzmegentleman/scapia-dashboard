import { Lines } from '../charts/Lines';
import { StackedArea } from '../charts/StackedArea';
import {
  ScapiaDataset,
  formatCr,
  formatMonthLabel,
  formatMonthShort,
  getInsight,
} from '../data';
import { ModuleHeader } from './ModuleHeader';

interface FundProps {
  data: ScapiaDataset;
  subview: string;
  monthIndex: number;
  onChangeSubview: (id: string) => void;
  onChangeMonth: (idx: number) => void;
}

export default function Fund({
  data,
  subview,
  monthIndex,
  onChangeSubview,
  onChangeMonth,
}: FundProps) {
  const xShort = data.series.months.map(formatMonthShort);
  const pnlNow = data.monthly_pnl[monthIndex];
  const partnerNow = data.partner_network_mix[monthIndex];
  const runwayInsight = getInsight(data, 'runway');
  const netInsight = getInsight(data, 'net_loss_trend');

  const subtitle =
    subview === 'runway'
      ? runwayInsight?.text ?? 'Simulated cash position & runway'
      : subview === 'pnl'
        ? netInsight?.text ?? 'Monthly P&L trajectory'
        : `Co-branded issuers & network rails · ${formatMonthLabel(data.series.months[monthIndex])}`;

  const bankSeries = [
    {
      key: 'fed',
      label: 'Federal',
      color: 'var(--violet)',
      values: data.partner_network_mix.map((p) => p.federal_bank * 100),
    },
    {
      key: 'bob',
      label: 'BOBCARD',
      color: 'var(--violet-hi)',
      values: data.partner_network_mix.map((p) => p.bobcard * 100),
    },
    {
      key: 'axis',
      label: 'Axis Bank',
      color: 'var(--sky)',
      values: data.partner_network_mix.map((p) => p.axis_bank * 100),
    },
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-2" data-testid="module-fund">
      <div>
        <ModuleHeader
          title="Fund"
          subtitle={subtitle}
          subviews={[
            { id: 'runway', label: 'Cash & runway' },
            { id: 'pnl', label: 'P&L' },
            { id: 'partners', label: 'Partners' },
          ]}
          activeSubview={subview}
          onSelectSubview={onChangeSubview}
        />

        {subview === 'runway' && (
          <Lines
            xLabels={xShort}
            series={[
              {
                id: 'cash',
                label: 'Cash (₹ Cr)',
                color: 'var(--mint)',
                values: data.monthly_pnl.map((p) => p.cash_cr),
                areaFade: true,
              },
              {
                id: 'burn',
                label: 'Net burn (₹ Cr)',
                color: 'var(--coral)',
                values: data.monthly_pnl.map((p) => Math.abs(p.net_result_cr)),
                dashed: true,
              },
            ]}
            formatY={(v) => `₹${Math.round(v)}`}
            activeIndex={monthIndex}
            onSelectIndex={onChangeMonth}
            height={210}
          />
        )}

        {subview === 'pnl' && (
          <Lines
            xLabels={xShort}
            series={[
              {
                id: 'rev',
                label: 'Revenue',
                color: 'var(--violet-hi)',
                values: data.monthly_pnl.map((p) => p.revenue_cr),
                areaFade: true,
              },
              {
                id: 'rew',
                label: 'Rewards',
                color: 'var(--sunrise-b)',
                values: data.monthly_pnl.map((p) => p.reward_cost_cr),
              },
              {
                id: 'net',
                label: 'Net result',
                color: 'var(--coral)',
                values: data.monthly_pnl.map((p) => p.net_result_cr),
              },
            ]}
            formatY={(v) => `₹${v.toFixed(0)}`}
            activeIndex={monthIndex}
            zeroLine
            onSelectIndex={onChangeMonth}
            height={210}
          />
        )}

        {subview === 'partners' && (
          <StackedArea
            months={data.series.months}
            series={bankSeries}
            activeIndex={monthIndex}
            onSelectMonth={onChangeMonth}
            height={210}
          />
        )}
      </div>

      {subview === 'partners' ? (
        <div className="grid grid-cols-3 gap-2 rounded-[12px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 p-2.5 text-[12px]">
          <div>
            <div className="text-[var(--ivory-3)]">Visa share</div>
            <div className="font-mono-num text-[15px] font-semibold text-[var(--ivory)]">
              {(partnerNow.visa_share * 100).toFixed(0)}%
            </div>
          </div>
          <div>
            <div className="text-[var(--ivory-3)]">RuPay share</div>
            <div className="font-mono-num text-[15px] font-semibold text-[var(--violet-hi)]">
              {(partnerNow.rupay_share * 100).toFixed(0)}%
            </div>
          </div>
          <div>
            <div className="text-[var(--ivory-3)]">Mastercard</div>
            <div className="font-mono-num text-[15px] font-semibold text-[var(--sky)]">
              {(partnerNow.mastercard_share * 100).toFixed(0)}%
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 rounded-[12px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 p-2.5 text-[12px]">
          <div>
            <div className="text-[var(--ivory-3)]">Cash balance</div>
            <div className="font-mono-num text-[15px] font-semibold text-[var(--mint)]">
              {formatCr(pnlNow.cash_cr, 0)}
            </div>
          </div>
          <div>
            <div className="text-[var(--ivory-3)]">Runway</div>
            <div className="font-mono-num text-[15px] font-semibold text-[var(--ivory)]">
              {pnlNow.runway_months.toFixed(1)}m
            </div>
          </div>
          <div>
            <div className="text-[var(--ivory-3)]">Net result</div>
            <div className="font-mono-num text-[15px] font-semibold text-[var(--coral)]">
              {formatCr(pnlNow.net_result_cr, 1)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
