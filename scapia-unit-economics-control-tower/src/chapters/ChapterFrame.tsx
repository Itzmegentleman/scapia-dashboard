import { ReactNode } from 'react';
import { LayoutMode } from '../navigation';

interface ChapterFrameProps {
  id: string;
  num: string;
  eyebrow: string;
  headline: string;
  summaryLine?: string;
  scopeLabel?: string;
  layoutMode?: LayoutMode;
  children: ReactNode;
}

export function ChapterFrame({
  id,
  num,
  eyebrow,
  headline,
  summaryLine,
  scopeLabel,
  layoutMode = 'split',
  children,
}: ChapterFrameProps) {
  const isWide = layoutMode === 'focus-data';

  return (
    <section id={id} data-chapter-section={num} className="space-y-3.5">
      <div className="border-b border-slate-200/90 pb-3">
        <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-medium text-slate-500">
          <span className="font-mono-num font-semibold text-indigo-600">{num}</span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-slate-700">{eyebrow}</span>
          {scopeLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-slate-500">{scopeLabel}</span>
            </>
          )}
        </div>
        <h2 className="mt-1.5 font-display text-[19px] leading-[1.25] font-semibold tracking-tight text-slate-900 sm:text-[21px]">
          {headline}
        </h2>
        {summaryLine && (
          <p className="mt-1 text-[12.5px] leading-snug text-slate-600">{summaryLine}</p>
        )}
      </div>

      <div
        className={
          isWide
            ? 'grid grid-cols-1 gap-3.5 lg:grid-cols-2 lg:items-start'
            : 'space-y-3.5'
        }
      >
        {children}
      </div>
    </section>
  );
}
