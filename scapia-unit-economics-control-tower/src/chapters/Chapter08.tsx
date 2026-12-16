import { Lines } from '../charts/Lines';
import { StackedArea } from '../charts/StackedArea';
import { ScapiaDataset, formatCr, formatMonthLabel, formatMonthShort } from '../data';
import { LayoutMode } from '../navigation';
import { THEME } from '../theme';
import { ChapterFrame } from './ChapterFrame';

interface ChapterProps {
  data: ScapiaDataset;
  monthIndex: number;
  layoutMode?: LayoutMode;
  onSelectMonth: (m: number) => void;
}

export default function Chapter08({
  data,
  monthIndex,
  layoutMode = 'split',
  onSelectMonth,
}: ChapterProps) {
  const pnl = data.monthly_pnl[monthIndex];
  const mix = data.partner_network_mix[monthIndex];

  const headline = `${formatCr(pnl.cash_cr, 1)} cash gives ${pnl.runway_months.toFixed(1)} months runway; Axis Bank reached ${(mix.axis_bank * 100).toFixed(0)}% share`;

  const summaryLine = `${formatMonthLabel(pnl.month)} net result: ${formatCr(pnl.net_result_cr, 1)} on ${formatCr(pnl.revenue_cr, 1)} revenue (₹885.8 Cr Series B/C equity raised).`;

  const totalBurnSeries = data.monthly_pnl.map(
    (p) => p.reward_cost_cr + p.credit_loss_cr + p.cost_to_serve_cr + p.marketing_cr + p.people_cr + p.tech_other_cr
  );

  return (
    <ChapterFrame
      id="chapter-8"
      num="08"
      eyebrow="Capital & Partners"
      headline={headline}
      summaryLine={summaryLine}
      scopeLabel="P&L & issuance mix"
      layoutMode={layoutMode}
    >
      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Monthly Revenue, Operating Costs &amp; Net Result (₹ Cr)
          </h3>
          <span className="text-[11px] font-medium text-slate-400">National</span>
        </div>
        <Lines
          xLabels={data.series.months.map(formatMonthShort)}
          activeXIndex={monthIndex}
          onSelectX={onSelectMonth}
          height={225}
          yFormat={(v) => `₹${v.toFixed(0)} Cr`}
          zeroLine
          series={[
            {
              id: 'rev',
              label: 'Monthly revenue',
              color: THEME.brand600,
              values: data.monthly_pnl.map((p) => p.revenue_cr),
              area: true,
            },
            {
              id: 'burn',
              label: 'Total costs',
              color: THEME.warn,
              values: totalBurnSeries,
            },
            {
              id: 'net',
              label: 'Net result',
              color: THEME.bad,
              values: data.monthly_pnl.map((p) => p.net_result_cr),
              dashed: true,
            },
          ]}
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-slate-900">
            Co-Branded Bank Partner Share
          </h3>
          <span className="text-[11px] font-medium text-slate-400">Issuance</span>
        </div>
        <StackedArea
          months={data.series.months}
          activeMonthIndex={monthIndex}
          onSelectMonth={onSelectMonth}
          height={205}
          series={[
            { name: 'Federal Bank', color: THEME.brand600, values: data.partner_network_mix.map((p) => p.federal_bank) },
            { name: 'BOBCARD', color: THEME.travel, values: data.partner_network_mix.map((p) => p.bobcard) },
            { name: 'Axis Bank', color: THEME.good, values: data.partner_network_mix.map((p) => p.axis_bank) },
          ]}
        />

        {/* Card network mix readout */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-[11.5px] text-slate-600 tabular-nums">
          <span className="font-medium text-slate-800">
            Network mix ({formatMonthLabel(mix.month)}):
          </span>
          <div className="flex flex-wrap items-center gap-3.5 font-mono-num">
            <span>Visa {(mix.visa_share * 100).toFixed(1)}%</span>
            <span>RuPay {(mix.rupay_share * 100).toFixed(1)}%</span>
            <span>Mastercard {(mix.mastercard_share * 100).toFixed(1)}%</span>
          </div>
        </div>
      </div>
    </ChapterFrame>
  );
}
