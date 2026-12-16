import { ReactNode, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, GripHorizontal } from 'lucide-react';

interface SheetProps {
  collapsed: boolean;
  shortViewport: boolean;
  onToggleCollapse: () => void;
  children: ReactNode;
}

type MobileSnap = 'peek' | 'half' | 'full';

export function Sheet({ collapsed, shortViewport, onToggleCollapse, children }: SheetProps) {
  const [snap, setSnap] = useState<MobileSnap>('half');
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 900 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 899px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const cycleSnap = () => {
    setSnap((prev) => (prev === 'peek' ? 'half' : prev === 'half' ? 'full' : 'peek'));
  };

  if (isMobile) {
    const mobileHeightClass =
      snap === 'peek' ? 'h-[28dvh]' : snap === 'half' ? 'h-[58dvh]' : 'h-[82dvh]';

    return (
      <aside
        className={`glass-surface fixed right-2 bottom-[66px] left-2 z-20 flex flex-col overflow-hidden transition-[height] duration-300 ${mobileHeightClass}`}
        data-testid="mobile-sheet"
      >
        <button
          type="button"
          onClick={cycleSnap}
          aria-label="Cycle sheet height"
          className="flex w-full shrink-0 items-center justify-center gap-2 border-b border-[var(--grid-line)] py-1.5 text-[12px] text-[var(--ivory-3)]"
        >
          <GripHorizontal className="h-4 w-4" />
          <span>{snap === 'peek' ? 'Expand' : snap === 'half' ? 'More' : 'Minimize'}</span>
        </button>
        <div className="flex-1 overflow-y-auto px-3.5 py-2.5">{children}</div>
      </aside>
    );
  }

  return (
    <div
      className="fixed right-3 z-20 flex"
      style={{
        top: 76,
        bottom: shortViewport ? 80 : 112,
      }}
    >
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand module sheet' : 'Collapse module sheet'}
        data-testid="sheet-collapse-btn"
        className="glass-surface mr-2 flex h-9 w-8 self-start items-center justify-center text-[var(--ivory-2)] hover:text-[var(--ivory)]"
      >
        {collapsed ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </button>

      {!collapsed && (
        <aside
          className="glass-surface flex h-full w-[400px] flex-col overflow-hidden p-4 min-[1920px]:w-[480px]"
          data-testid="module-sheet"
        >
          {children}
        </aside>
      )}
    </div>
  );
}
