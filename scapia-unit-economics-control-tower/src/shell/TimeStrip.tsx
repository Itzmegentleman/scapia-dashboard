import { useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { TimelineEvent, formatMonthLabel, formatMonthShort } from '../data';

interface TimeStripProps {
  months: string[];
  monthIndex: number;
  newCards: number[];
  events: TimelineEvent[];
  isPlaying: boolean;
  shortViewport: boolean;
  onChangeMonth: (idx: number) => void;
  onTogglePlay: () => void;
}

export function TimeStrip({
  months,
  monthIndex,
  newCards,
  events,
  isPlaying,
  shortViewport,
  onChangeMonth,
  onTogglePlay,
}: TimeStripProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [hoverEvent, setHoverEvent] = useState<TimelineEvent | null>(null);

  const eventByMonthIdx = useMemo(() => {
    const map = new Map<number, TimelineEvent>();
    for (const ev of events) {
      const idx = months.indexOf(ev.month);
      if (idx >= 0) map.set(idx, ev);
    }
    return map;
  }, [events, months]);

  const activeEvent = hoverEvent ?? eventByMonthIdx.get(monthIndex) ?? null;

  const areaPath = useMemo(() => {
    if (!newCards.length) return '';
    const maxV = Math.max(1, ...newCards);
    const w = 1000;
    const h = 36;
    const pts = newCards.map((v, i) => {
      const x = (i / Math.max(1, newCards.length - 1)) * w;
      const y = h - (v / maxV) * (h - 6);
      return [x, y] as const;
    });
    const line = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    return `${line} L${w},${h} L0,${h} Z`;
  }, [newCards]);

  const pickMonthFromPointer = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const idx = Math.round(ratio * (months.length - 1));
    onChangeMonth(idx);
  };

  const progressPct = (monthIndex / Math.max(1, months.length - 1)) * 100;

  return (
    <footer
      className={`glass-surface fixed right-3 bottom-3 left-3 z-20 hidden items-center gap-4 px-4 transition-[height] min-[900px]:flex ${
        shortViewport ? 'h-[56px]' : 'h-[88px]'
      }`}
      data-testid="time-strip"
    >
      {/* Play/Pause + Serif Month */}
      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause timeline playback' : 'Play timeline'}
          data-testid="timeline-play-btn"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--glass-line)] bg-[var(--space-2)] text-[var(--ivory)] hover:border-[var(--violet-hi)]"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
        </button>

        <div className="min-w-[116px]">
          <div
            className="font-serif-display text-[20px] leading-tight text-[var(--ivory)] tabular-nums"
            data-testid="timeline-month-label"
          >
            {formatMonthLabel(months[monthIndex])}
          </div>
          {!shortViewport && (
            <div className="truncate text-[12px] text-[var(--ivory-3)]">
              {activeEvent
                ? `${activeEvent.verified ? '●' : '○'} ${activeEvent.label}`
                : `Month ${monthIndex + 1} of ${months.length}`}
            </div>
          )}
        </div>
      </div>

      {/* Interactive 24-month track + faint new_cards silhouette + event markers */}
      <div className="relative flex flex-1 flex-col justify-center">
        <div
          ref={trackRef}
          role="slider"
          aria-label="Timeline month"
          aria-valuemin={0}
          aria-valuemax={months.length - 1}
          aria-valuenow={monthIndex}
          aria-valuetext={formatMonthLabel(months[monthIndex])}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') onChangeMonth(Math.min(months.length - 1, monthIndex + 1));
            if (e.key === 'ArrowLeft') onChangeMonth(Math.max(0, monthIndex - 1));
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            pickMonthFromPointer(e.clientX);
          }}
          onPointerMove={(e) => {
            if (e.buttons === 1) pickMonthFromPointer(e.clientX);
          }}
          className="relative h-10 cursor-pointer select-none"
        >
          {!shortViewport && (
            <svg
              viewBox="0 0 1000 36"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-2.5 h-7 w-full opacity-35"
              aria-hidden="true"
            >
              <path d={areaPath} fill="var(--violet)" />
            </svg>
          )}

          {/* Base rail */}
          <div className="absolute right-0 bottom-2 left-0 h-1 rounded-full bg-[var(--space-2)]" />
          <div
            className="absolute bottom-2 left-0 h-1 rounded-full bg-[var(--violet)]"
            style={{ width: `${progressPct}%` }}
          />

          {/* Event markers */}
          {events.map((ev) => {
            const idx = months.indexOf(ev.month);
            if (idx < 0) return null;
            const leftPct = (idx / Math.max(1, months.length - 1)) * 100;
            return (
              <button
                key={ev.month + ev.label}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeMonth(idx);
                }}
                onMouseEnter={() => setHoverEvent(ev)}
                onMouseLeave={() => setHoverEvent(null)}
                aria-label={`${ev.label} (${formatMonthLabel(ev.month)})`}
                style={{ left: `${leftPct}%` }}
                className="absolute bottom-[5px] z-10 -translate-x-1/2 p-1"
                title={`${formatMonthShort(ev.month)}: ${ev.label}`}
              >
                <span
                  className="block h-2.5 w-2.5 rounded-full border-2"
                  style={{
                    backgroundColor: ev.verified ? 'var(--sunrise-b)' : 'var(--space-0)',
                    borderColor: ev.verified ? 'var(--sunrise-b)' : 'var(--ivory-2)',
                  }}
                />
              </button>
            );
          })}

          {/* Handle */}
          <div
            style={{ left: `${progressPct}%` }}
            className="pointer-events-none absolute bottom-0.5 z-20 h-4 w-4 -translate-x-1/2 rounded-full border-[2.5px] border-[var(--violet)] bg-[var(--ivory)] shadow"
          />
        </div>

        {!shortViewport && (
          <div className="flex justify-between font-mono-num text-[12px] text-[var(--ivory-3)]">
            <span>{formatMonthShort(months[0])}</span>
            <span>{formatMonthShort(months[Math.floor((months.length - 1) / 2)])}</span>
            <span>{formatMonthShort(months[months.length - 1])}</span>
          </div>
        )}
      </div>
    </footer>
  );
}
