import { Command, Database, Moon, Sun } from 'lucide-react';
import { formatMonthLabel } from '../data';
import { MODULES, ModuleId } from '../store';
import { ThemeMode } from '../theme';

interface TopBarProps {
  module: ModuleId;
  monthYm: string;
  theme: ThemeMode;
  selectedCity: string | null;
  comparedCity: string | null;
  routeLabel: string | null;
  onToggleTheme: () => void;
  onOpenSources: () => void;
  onOpenCommand: () => void;
  onClearSelection: () => void;
}

export function TopBar({
  module,
  monthYm,
  theme,
  selectedCity,
  comparedCity,
  routeLabel,
  onToggleTheme,
  onOpenSources,
  onOpenCommand,
  onClearSelection,
}: TopBarProps) {
  const modMeta = MODULES.find((m) => m.id === module) ?? MODULES[0];

  return (
    <header
      className="glass-surface fixed top-3 right-3 left-3 z-30 flex h-[52px] items-center justify-between gap-3 px-4"
      data-testid="topbar"
    >
      {/* Left: Brand & Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex items-center gap-2.5">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="shrink-0"
            aria-hidden="true"
          >
            <rect width="24" height="24" rx="7" fill="var(--violet)" />
            <path
              d="M6.5 14.5C9 14.5 11.5 12 14.5 7.5L17.5 11.5C15 14.5 11.5 16.5 6.5 16.5V14.5Z"
              fill="#F6F1E7"
            />
            <circle cx="16.5" cy="7.5" r="1.5" fill="var(--sunrise-b)" />
          </svg>
          <span className="truncate font-serif-display text-[17px] font-normal tracking-tight text-[var(--ivory)]">
            Scapia <span className="hidden text-[var(--ivory-2)] sm:inline">Control Tower</span>
          </span>
        </div>

        <nav className="hidden items-center gap-1.5 text-[13px] text-[var(--ivory-2)] md:flex" aria-label="Breadcrumb">
          <span className="text-[var(--ivory-3)]">/</span>
          <button
            type="button"
            onClick={onClearSelection}
            className="rounded-[6px] px-1.5 py-0.5 font-medium text-[var(--ivory)] hover:bg-[var(--space-2)]"
          >
            {modMeta.label}
          </button>
          {selectedCity && (
            <>
              <span className="text-[var(--ivory-3)]">›</span>
              <span className="font-medium text-[var(--violet-hi)]">
                {selectedCity}
                {comparedCity ? ` vs ${comparedCity}` : ''}
              </span>
            </>
          )}
          {routeLabel && (
            <>
              <span className="text-[var(--ivory-3)]">›</span>
              <span className="font-medium text-[var(--sunrise-b)]">{routeLabel}</span>
            </>
          )}
        </nav>
      </div>

      {/* Right: Theme switch, month readout, Simulated data trigger, Cmd+K */}
      <div className="flex shrink-0 items-center gap-2">
        <span className="hidden font-mono-num text-[12px] text-[var(--ivory-2)] lg:inline">
          {formatMonthLabel(monthYm)}
        </span>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'night' ? 'day' : 'night'} imagery`}
          data-testid="theme-toggle"
          className="inline-flex h-8 items-center gap-1.5 rounded-[10px] border border-[var(--glass-line)] bg-[var(--space-2)]/70 px-2.5 text-[12px] font-medium text-[var(--ivory)] hover:border-[var(--violet-hi)]"
        >
          {theme === 'night' ? (
            <>
              <Moon className="h-3.5 w-3.5 text-[var(--violet-hi)]" />
              <span>Night</span>
            </>
          ) : (
            <>
              <Sun className="h-3.5 w-3.5 text-[var(--sunrise-b)]" />
              <span>Day</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSources}
          data-testid="simulated-data-btn"
          className="inline-flex h-8 items-center gap-1.5 rounded-[10px] border border-[var(--glass-line)] bg-[var(--space-2)]/70 px-2.5 text-[12px] font-medium text-[var(--ivory-2)] hover:border-[var(--violet-hi)] hover:text-[var(--ivory)]"
        >
          <Database className="h-3.5 w-3.5 text-[var(--sunrise-b)]" />
          <span>Simulated data</span>
        </button>

        <button
          type="button"
          onClick={onOpenCommand}
          aria-label="Open command palette"
          data-testid="command-trigger"
          className="inline-flex h-8 items-center gap-1 rounded-[10px] border border-[var(--glass-line)] bg-[var(--space-2)]/70 px-2.5 font-mono-num text-[12px] text-[var(--ivory-2)] hover:border-[var(--violet-hi)] hover:text-[var(--ivory)]"
        >
          <Command className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">K</span>
        </button>
      </div>
    </header>
  );
}
