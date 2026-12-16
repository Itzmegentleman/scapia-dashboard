import { EXECUTIVE_TABS, ExecutiveTabId } from '../navigation';

interface JourneyRibbonProps {
  activeTab: ExecutiveTabId;
  onSelectTab: (tabId: ExecutiveTabId) => void;
}

export function JourneyRibbon({ activeTab, onSelectTab }: JourneyRibbonProps) {
  return (
    <nav
      aria-label="Executive control tower sections"
      className="relative z-30 h-11 w-full shrink-0 border-b border-slate-800/90 bg-[#0F1B2E] text-slate-300"
    >
      <div className="no-scrollbar flex h-full w-full items-center gap-1 overflow-x-auto px-4 sm:gap-2 sm:px-6">
        {EXECUTIVE_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              data-testid={`tab-${tab.id}`}
              className={`relative inline-flex h-full items-center gap-2 px-3 text-[12.5px] whitespace-nowrap shrink-0 transition ${
                active
                  ? 'font-semibold text-white'
                  : 'font-medium text-slate-400 hover:text-slate-100'
              }`}
            >
              <span
                className={`font-mono-num text-[11px] ${
                  active ? 'text-sky-400' : 'text-slate-500'
                }`}
              >
                {tab.num}
              </span>
              <span>{tab.label}</span>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute right-2 bottom-0 left-2 h-[2px] rounded-t-full bg-sky-400"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
