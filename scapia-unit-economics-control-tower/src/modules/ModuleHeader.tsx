interface ModuleHeaderProps {
  title: string;
  subtitle: string;
  subviews?: { id: string; label: string }[];
  activeSubview?: string;
  onSelectSubview?: (id: string) => void;
}

export function ModuleHeader({
  title,
  subtitle,
  subviews,
  activeSubview,
  onSelectSubview,
}: ModuleHeaderProps) {
  return (
    <div className="mb-3 shrink-0">
      <h1 className="font-serif-display text-[24px] leading-tight font-normal tracking-tight text-[var(--ivory)]">
        {title}
      </h1>
      <p className="mt-0.5 truncate text-[12px] text-[var(--ivory-2)]">{subtitle}</p>

      {subviews && subviews.length > 0 && onSelectSubview && (
        <div
          className="mt-2.5 grid gap-1 rounded-[10px] border border-[var(--glass-line)] bg-[var(--space-2)]/65 p-1"
          style={{ gridTemplateColumns: `repeat(${subviews.length}, minmax(0, 1fr))` }}
          role="tablist"
        >
          {subviews.map((sv) => {
            const active = activeSubview === sv.id;
            return (
              <button
                key={sv.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`subview-${sv.id}`}
                onClick={() => onSelectSubview(sv.id)}
                className={`truncate rounded-[7px] px-2 py-1 text-[12px] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--violet)] text-[#F6F1E7]'
                    : 'text-[var(--ivory-2)] hover:text-[var(--ivory)]'
                }`}
              >
                {sv.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
