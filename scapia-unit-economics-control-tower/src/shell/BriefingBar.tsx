import { X } from 'lucide-react';
import { BRIEFINGS } from '../briefings';
import { BriefingId } from '../store';

interface BriefingBarProps {
  briefingId: BriefingId;
  elapsedSec: number;
  caption: string;
  onStop: () => void;
}

export function BriefingBar({ briefingId, elapsedSec, caption, onStop }: BriefingBarProps) {
  const def = BRIEFINGS.find((b) => b.id === briefingId);
  if (!def) return null;
  const pct = Math.min(100, Math.max(0, (elapsedSec / def.durationSec) * 100));

  return (
    <div
      className="glass-surface fixed top-[68px] left-1/2 z-30 flex w-[min(460px,calc(100vw-24px))] -translate-x-1/2 flex-col gap-1.5 px-4 py-2.5"
      data-testid="briefing-bar"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[12px] font-semibold uppercase tracking-wider text-[var(--violet-hi)]">
            Briefing · {def.title}
          </div>
          <div className="truncate text-[13px] text-[var(--ivory)]">{caption}</div>
        </div>
        <button
          type="button"
          onClick={onStop}
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-[8px] border border-[var(--glass-line)] bg-[var(--space-2)] px-2.5 text-[12px] font-medium text-[var(--ivory)] hover:border-[var(--violet-hi)]"
        >
          <span>Skip</span>
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--space-2)]">
        <div
          className="h-full rounded-full bg-[var(--mint)] transition-[width] duration-200"
          style={{ width: `${pct.toFixed(1)}%` }}
        />
      </div>
    </div>
  );
}
