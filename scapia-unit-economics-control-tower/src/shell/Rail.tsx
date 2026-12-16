import { useState } from 'react';
import {
  Activity,
  Award,
  Compass,
  CreditCard,
  IndianRupee,
  Landmark,
  MoreHorizontal,
  Plane,
  Repeat,
  ShieldAlert,
  UserPlus,
  X,
} from 'lucide-react';
import { MODULES, ModuleId } from '../store';

interface RailProps {
  activeModule: ModuleId;
  shortViewport: boolean;
  onSelectModule: (m: ModuleId) => void;
}

const ICONS: Record<ModuleId, typeof Compass> = {
  overview: Compass,
  acquire: UserPlus,
  spend: CreditCard,
  travel: Plane,
  earn: IndianRupee,
  reward: Award,
  risk: ShieldAlert,
  retain: Repeat,
  fund: Landmark,
};

const MOBILE_PRIMARY: ModuleId[] = ['overview', 'acquire', 'travel', 'reward', 'risk'];
const MOBILE_MORE: ModuleId[] = ['spend', 'earn', 'retain', 'fund'];

export function Rail({ activeModule, shortViewport, onSelectModule }: RailProps) {
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <>
      {/* Desktop Left Rail (72px) */}
      <aside
        className="glass-surface fixed left-3 z-20 hidden w-[72px] flex-col items-center justify-between py-2 min-[900px]:flex"
        style={{
          top: 76,
          bottom: shortViewport ? 80 : 112,
        }}
        aria-label="Modules"
        data-testid="left-rail"
      >
        <div className="flex w-full flex-col items-center gap-0.5 px-1.5">
          {MODULES.map((m) => {
            const Icon = ICONS[m.id] ?? Activity;
            const active = activeModule === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectModule(m.id)}
                title={`${m.label} (${m.index})`}
                data-testid={`rail-${m.id}`}
                aria-current={active ? 'page' : undefined}
                className={`relative flex w-full flex-col items-center justify-center rounded-[11px] py-1.5 transition-colors ${
                  active
                    ? 'bg-[var(--violet)]/22 text-[var(--ivory)]'
                    : 'text-[var(--ivory-2)] hover:bg-[var(--space-2)]/70 hover:text-[var(--ivory)]'
                }`}
              >
                {active && (
                  <span
                    className="absolute top-1.5 bottom-1.5 left-0.5 w-[3px] rounded-full bg-[var(--violet)] transition-all"
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.1 : 1.75} />
                <span className="mt-0.5 text-[12px] leading-tight font-medium">
                  {m.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar (< 900px) */}
      <nav
        className="glass-surface fixed right-2 bottom-2 left-2 z-30 flex h-[58px] items-center justify-around px-1 min-[900px]:hidden"
        aria-label="Mobile navigation"
        data-testid="mobile-rail"
      >
        {MOBILE_PRIMARY.map((id) => {
          const m = MODULES.find((it) => it.id === id)!;
          const Icon = ICONS[id];
          const active = activeModule === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMoreOpen(false);
                onSelectModule(id);
              }}
              className={`flex flex-col items-center justify-center rounded-[10px] px-2.5 py-1 ${
                active ? 'text-[var(--violet-hi)]' : 'text-[var(--ivory-2)]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="mt-0.5 text-[12px] font-medium">{m.shortLabel}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          className={`flex flex-col items-center justify-center rounded-[10px] px-2.5 py-1 ${
            MOBILE_MORE.includes(activeModule) ? 'text-[var(--violet-hi)]' : 'text-[var(--ivory-2)]'
          }`}
        >
          <MoreHorizontal className="h-5 w-5" />
          <span className="mt-0.5 text-[12px] font-medium">More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {moreOpen && (
        <div className="glass-surface fixed right-3 bottom-[72px] z-30 w-52 p-2 md:hidden">
          <div className="mb-1 flex items-center justify-between px-2 py-1 text-[12px] font-semibold text-[var(--ivory-3)]">
            <span>More modules</span>
            <button type="button" onClick={() => setMoreOpen(false)} aria-label="Close menu">
              <X className="h-4 w-4" />
            </button>
          </div>
          {MOBILE_MORE.map((id) => {
            const m = MODULES.find((it) => it.id === id)!;
            const Icon = ICONS[id];
            const active = activeModule === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelectModule(id);
                  setMoreOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[13px] ${
                  active
                    ? 'bg-[var(--violet)]/25 font-semibold text-[var(--ivory)]'
                    : 'text-[var(--ivory-2)] hover:bg-[var(--space-2)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
