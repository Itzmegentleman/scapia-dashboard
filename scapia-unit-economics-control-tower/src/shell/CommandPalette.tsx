import { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, MapPin, Plane, PlayCircle, Search, X } from 'lucide-react';
import { BRIEFINGS } from '../briefings';
import { AIRPORT_CODES, ScapiaDataset } from '../data';
import { BriefingId, MODULES, ModuleId } from '../store';

interface CommandPaletteProps {
  data: ScapiaDataset;
  onClose: () => void;
  onSelectModule: (m: ModuleId) => void;
  onSelectCity: (name: string) => void;
  onSelectRoute: (idx: number) => void;
  onStartBriefing: (id: BriefingId) => void;
}

interface PaletteItem {
  id: string;
  kind: 'Module' | 'City' | 'Route' | 'Briefing';
  title: string;
  subtitle: string;
  searchText: string;
  run: () => void;
}

export function CommandPalette({
  data,
  onClose,
  onSelectModule,
  onSelectCity,
  onSelectRoute,
  onStartBriefing,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const allItems = useMemo<PaletteItem[]>(() => {
    const items: PaletteItem[] = [];

    for (const m of MODULES) {
      items.push({
        id: `mod-${m.id}`,
        kind: 'Module',
        title: m.label,
        subtitle: `${m.lensTitle} · Shortcut ${m.index}`,
        searchText: `${m.label} ${m.lensTitle} ${m.id}`.toLowerCase(),
        run: () => onSelectModule(m.id),
      });
    }

    for (const b of BRIEFINGS) {
      items.push({
        id: `brief-${b.id}`,
        kind: 'Briefing',
        title: b.title,
        subtitle: b.subtitle,
        searchText: `${b.title} ${b.subtitle} briefing story`.toLowerCase(),
        run: () => onStartBriefing(b.id),
      });
    }

    for (const c of data.cities) {
      const code = AIRPORT_CODES[c.name] ?? '';
      items.push({
        id: `city-${c.name}`,
        kind: 'City',
        title: c.name,
        subtitle: `Tier ${c.tier}${code ? ` · ${code}` : ''}`,
        searchText: `${c.name} ${code} tier ${c.tier}`.toLowerCase(),
        run: () => onSelectCity(c.name),
      });
    }

    data.routes.forEach((r, index) => {
      const oCode = AIRPORT_CODES[r.origin] ?? '';
      const dCode = AIRPORT_CODES[r.destination] ?? '';
      items.push({
        id: `route-${index}`,
        kind: 'Route',
        title: `${r.origin} → ${r.destination}`,
        subtitle: `${oCode}–${dCode} · ${r.kind}`,
        searchText: `${r.origin} ${r.destination} ${oCode} ${dCode} ${r.kind}`.toLowerCase(),
        run: () => onSelectRoute(index),
      });
    });

    return items;
  }, [data, onSelectModule, onStartBriefing, onSelectCity, onSelectRoute]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    const tokens = q.split(/\s+/);
    return allItems
      .filter((it) => tokens.every((tk) => it.searchText.includes(tk)))
      .slice(0, 14);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 pt-[12dvh] px-4 backdrop-blur-sm"
      onClick={onClose}
      data-testid="command-palette"
    >
      <div
        className="glass-surface w-full max-w-[540px] overflow-hidden bg-[var(--glass-solid)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--glass-line)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--ivory-3)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && filtered[activeIdx]) {
                e.preventDefault();
                filtered[activeIdx].run();
                onClose();
              } else if (e.key === 'Escape') {
                onClose();
              }
            }}
            placeholder="Jump to module, city, route, or briefing..."
            className="w-full bg-transparent text-[14px] text-[var(--ivory)] placeholder:text-[var(--ivory-3)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-[6px] p-1 text-[var(--ivory-2)] hover:text-[var(--ivory)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <div className="px-3 py-6 text-center text-[13px] text-[var(--ivory-3)]">
              No matching modules, cities, routes, or briefings.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIdx;
              const Icon =
                item.kind === 'Module'
                  ? Compass
                  : item.kind === 'City'
                    ? MapPin
                    : item.kind === 'Route'
                      ? Plane
                      : PlayCircle;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    item.run();
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-left transition-colors ${
                    selected ? 'bg-[var(--violet)]/25 text-[var(--ivory)]' : 'text-[var(--ivory-2)]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0 text-[var(--violet-hi)]" />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium text-[var(--ivory)]">
                        {item.title}
                      </div>
                      <div className="truncate text-[12px] text-[var(--ivory-3)]">{item.subtitle}</div>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono-num text-[12px] text-[var(--ivory-3)]">
                    {item.kind}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
