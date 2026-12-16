import { Heatmap } from '../charts/Heatmap';
import { ScapiaDataset } from '../data';
import { ThemeMode } from '../theme';
import { ModuleHeader } from './ModuleHeader';

interface RetainProps {
  data: ScapiaDataset;
  subview: string;
  theme: ThemeMode;
  onChangeSubview: (id: string) => void;
}

export default function Retain({ data, subview, theme, onChangeSubview }: RetainProps) {
  const rampCols = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12'];
  const rampRows = data.spend_ramp.map((c) => ({
    label: c.cohort,
    values: c.spend_per_card_vs_mature_by_month_on_book.slice(0, 12).map((v) =>
      v === null ? null : Math.round(v * 100)
    ),
  }));

  const retCols = ['M0', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11'];
  const retRows = data.cohorts.map((c) => ({
    label: c.cohort,
    values: c.spend_retention_index.slice(0, 12).map((v) =>
      v === null ? null : Math.round(v * 100)
    ),
  }));

  return (
    <div className="flex h-full flex-col justify-between gap-2" data-testid="module-retain">
      <div>
        <ModuleHeader
          title="Retain"
          subtitle={
            subview === 'ramp'
              ? 'New cardholders take 6–12m to reach mature spend (Axis Bank, Sep 2026)'
              : 'Cohort spend retention index (M0 = 100%)'
          }
          subviews={[
            { id: 'ramp', label: 'Spend ramp' },
            { id: 'retention', label: 'Retention' },
          ]}
          activeSubview={subview}
          onSelectSubview={onChangeSubview}
        />

        {subview === 'ramp' && (
          <Heatmap
            rows={rampRows}
            colLabels={rampCols}
            theme={theme}
            formatValue={(v) => `${Math.round(v)}%`}
            minVal={35}
            maxVal={100}
          />
        )}

        {subview === 'retention' && (
          <Heatmap
            rows={retRows}
            colLabels={retCols}
            theme={theme}
            formatValue={(v) => `${Math.round(v)}%`}
            minVal={50}
            maxVal={100}
          />
        )}
      </div>

      <div className="rounded-[12px] border border-[var(--grid-line)] bg-[var(--space-2)]/55 p-2.5 text-[12px] text-[var(--ivory-2)]">
        {subview === 'ramp'
          ? 'Spend per card starts near 43% of mature levels in M1 and reaches ~90%+ after M8–M10.'
          : 'Recent 2026 cohorts hold higher M3–M6 spend retention as UPI & travel frequency deepen.'}
      </div>
    </div>
  );
}
