import { THEME } from '../theme';

export interface HorizontalBarItem {
  id: string;
  label: string;
  value: number;
  formattedValue?: string;
  color?: string;
  active?: boolean;
}

interface HorizontalBarsProps {
  items: HorizontalBarItem[];
  height?: number;
  onSelect?: (id: string) => void;
}

export function HorizontalBars({ items, height, onSelect }: HorizontalBarsProps) {
  if (!items.length) {
    return null;
  }

  const maxVal = Math.max(1e-9, ...items.map((d) => d.value));

  return (
    <div
      className="flex flex-col justify-between gap-1.5"
      style={height ? { minHeight: `${height}px` } : undefined}
      data-testid="chart-horizontal-bars"
    >
      {items.map((item) => {
        const pct = Math.max(2, Math.min(100, (item.value / maxVal) * 100));
        const fill = item.color ?? THEME.brand600;
        const interactive = Boolean(onSelect);

        return (
          <button
            key={item.id}
            type="button"
            disabled={!interactive}
            onClick={() => onSelect?.(item.id)}
            className={`group flex w-full flex-col gap-1 rounded-md px-1.5 py-1 text-left transition ${
              interactive ? 'cursor-pointer hover:bg-slate-50' : 'cursor-default'
            } ${item.active ? 'bg-indigo-50/80 ring-1 ring-indigo-300' : ''}`}
          >
            <div className="flex items-baseline justify-between gap-2 text-[11.5px]">
              <span
                className={`truncate font-medium ${
                  item.active ? 'text-indigo-900' : 'text-slate-800'
                }`}
              >
                {item.label}
              </span>
              <span className="shrink-0 font-mono-num text-[11px] font-semibold text-slate-700">
                {item.formattedValue ?? item.value.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-[width] duration-300"
                style={{
                  width: `${pct.toFixed(1)}%`,
                  backgroundColor: fill,
                  opacity: item.active ? 1 : 0.88,
                }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}
