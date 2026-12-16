import { FunnelPoint, formatIN } from '../data';
import { THEME } from '../theme';

interface FunnelProps {
  point: FunnelPoint;
}

export function Funnel({ point }: FunnelProps) {
  const steps = [
    { label: 'App installs', value: point.installs, rate: null, color: '#94A3B8' },
    { label: 'Card applications', value: point.applications, rate: `${(point.apply_rate * 100).toFixed(1)}% apply`, color: THEME.travel },
    { label: 'Approved cards', value: point.approved, rate: `${(point.approval_rate * 100).toFixed(1)}% appr`, color: THEME.brand500 },
    { label: 'First spend (30d)', value: point.first_spend_30d, rate: `${(point.activation_rate * 100).toFixed(1)}% act`, color: THEME.brand600 },
    { label: 'Travel booking (90d)', value: point.first_travel_booking_90d, rate: `${(point.booking_rate * 100).toFixed(1)}% book`, color: THEME.good },
  ];

  const maxVal = Math.max(1, point.installs);

  return (
    <div className="flex flex-col gap-2.5" data-testid="chart-funnel">
      {steps.map((s) => {
        const pct = Math.max(4, (s.value / maxVal) * 100);
        return (
          <div key={s.label} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2 text-[12px]">
              <span className="font-medium text-slate-800">{s.label}</span>
              <div className="flex items-baseline gap-2.5 font-mono-num">
                {s.rate && <span className="text-[11.5px] text-slate-500">{s.rate}</span>}
                <span className="font-semibold text-slate-900">{formatIN(s.value)}</span>
              </div>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-[6px] bg-slate-100">
              <div
                className="h-full rounded-[6px] transition-[width] duration-300"
                style={{ width: `${pct.toFixed(1)}%`, backgroundColor: s.color }}
              />
            </div>
          </div>
        );
      })}
      <div className="mt-1 flex items-center justify-between border-t border-slate-200 pt-2 text-[12px] text-slate-600">
        <span>Install → 1st travel booking</span>
        <span className="font-mono-num font-semibold text-teal-700">
          {((point.first_travel_booking_90d / maxVal) * 100).toFixed(1)}% end-to-end
        </span>
      </div>
    </div>
  );
}
