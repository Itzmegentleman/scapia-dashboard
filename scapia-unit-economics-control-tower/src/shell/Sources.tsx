import { X } from 'lucide-react';
import { ScapiaDataset } from '../data';
import { IMAGERY_ATTRIBUTIONS } from '../map/baseLayers';

interface SourcesProps {
  data: ScapiaDataset;
  onClose: () => void;
}

export function Sources({ data, onClose }: SourcesProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={onClose}
      data-testid="sources-modal"
    >
      <div
        className="glass-surface flex max-h-[82dvh] w-full max-w-[600px] flex-col overflow-hidden bg-[var(--glass-solid)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--glass-line)] px-5 py-3.5">
          <div>
            <h2 className="font-serif-display text-[20px] font-normal text-[var(--ivory)]">
              Data status & sources
            </h2>
            <p className="text-[12px] text-[var(--ivory-2)]">
              Public anchors vs simulated operating metrics
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sources"
            className="rounded-[8px] p-1.5 text-[var(--ivory-2)] hover:bg-[var(--space-2)] hover:text-[var(--ivory)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 text-[13px]">
          <div className="rounded-[12px] border border-[var(--sunrise-b)]/40 bg-[var(--sunrise-b)]/10 p-3 text-[12px] text-[var(--ivory)]">
            {data.public_facts.note}
          </div>

          <div>
            <div className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-[var(--ivory-3)]">
              Public facts ({data.public_facts.company})
            </div>
            <ul className="space-y-2">
              {data.public_facts.facts.map((item, idx) => (
                <li
                  key={idx}
                  className="rounded-[10px] border border-[var(--grid-line)] bg-[var(--space-2)]/50 px-3 py-2"
                >
                  <div className="text-[13px] text-[var(--ivory)]">{item.fact}</div>
                  <div className="mt-0.5 text-[12px] text-[var(--ivory-3)]">Source: {item.source}</div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-[var(--ivory-3)]">
              Satellite, night lights & terrain imagery
            </div>
            <ul className="space-y-1.5">
              {IMAGERY_ATTRIBUTIONS.map((attr) => (
                <li
                  key={attr.name}
                  className="flex flex-wrap items-baseline justify-between gap-2 rounded-[8px] border border-[var(--grid-line)] px-3 py-1.5 text-[12px]"
                >
                  <span className="font-medium text-[var(--ivory)]">{attr.name}</span>
                  <span className="text-[var(--ivory-2)]">{attr.credit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
