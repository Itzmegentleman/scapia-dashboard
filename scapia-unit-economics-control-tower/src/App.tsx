import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Overview from './chapters/Overview';
import { Header } from './components/Header';
import { JourneyRibbon } from './components/JourneyRibbon';
import { CHAPTERS, ChapterId, ScapiaDataset, loadScapiaData } from './data';
import {
  CHAPTER_STEP_ORDER,
  CameraViewMode,
  EXECUTIVE_TABS,
  ExecutiveTabId,
  LayoutMode,
  getTabForChapter,
} from './navigation';

const Stage = lazy(() => import('./scene/Stage'));
const Chapter01 = lazy(() => import('./chapters/Chapter01'));
const Chapter02 = lazy(() => import('./chapters/Chapter02'));
const Chapter03 = lazy(() => import('./chapters/Chapter03'));
const Chapter04 = lazy(() => import('./chapters/Chapter04'));
const Chapter05 = lazy(() => import('./chapters/Chapter05'));
const Chapter06 = lazy(() => import('./chapters/Chapter06'));
const Chapter07 = lazy(() => import('./chapters/Chapter07'));
const Chapter08 = lazy(() => import('./chapters/Chapter08'));

const SCENE_DURATION_MS = 7000;

interface CinemaScene {
  chapter: ChapterId;
  cameraView: CameraViewMode;
  monthIndex: number;
  selectedCity: string | null;
  rewardPct: number;
  cutoff: number;
}

const CINEMA_SCENES: CinemaScene[] = [
  { chapter: 0, cameraView: 'auto', monthIndex: 23, selectedCity: null, rewardPct: 10, cutoff: 700 },
  { chapter: 1, cameraView: 'orbit', monthIndex: 23, selectedCity: 'Guwahati', rewardPct: 10, cutoff: 700 },
  { chapter: 2, cameraView: 'auto', monthIndex: 23, selectedCity: null, rewardPct: 10, cutoff: 700 },
  { chapter: 3, cameraView: 'auto', monthIndex: 23, selectedCity: 'Mumbai', rewardPct: 10, cutoff: 700 },
  { chapter: 4, cameraView: 'auto', monthIndex: 23, selectedCity: null, rewardPct: 10, cutoff: 700 },
  { chapter: 5, cameraView: 'auto', monthIndex: 23, selectedCity: null, rewardPct: 6.5, cutoff: 720 },
  { chapter: 6, cameraView: 'top-down', monthIndex: 23, selectedCity: 'Guwahati', rewardPct: 10, cutoff: 700 },
  { chapter: 7, cameraView: 'auto', monthIndex: 23, selectedCity: null, rewardPct: 10, cutoff: 700 },
  { chapter: 8, cameraView: 'orbit', monthIndex: 23, selectedCity: null, rewardPct: 10, cutoff: 700 },
];

function StageSkeleton() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#0C1829] text-[13px] text-slate-300">
      Loading 3D India Atlas…
    </div>
  );
}

function ChapterSkeleton() {
  return (
    <div className="h-[260px] w-full animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
  );
}

export default function App() {
  const [dataset, setDataset] = useState<ScapiaDataset | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ExecutiveTabId>('overview');
  const [chapter, setChapter] = useState<ChapterId>(0);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('split');
  const [cameraView, setCameraView] = useState<CameraViewMode>('auto');

  const [monthIndex, setMonthIndex] = useState<number>(23);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedRouteIndex, setSelectedRouteIndex] = useState<number | null>(null);
  const [rewardPct, setRewardPct] = useState<number>(10);
  const [cutoff, setCutoff] = useState<number>(700);

  const [isPlaying, setIsPlaying] = useState(false);
  const [cinemaMode, setCinemaMode] = useState(false);
  const [cinemaProgress, setCinemaProgress] = useState(0);

  useEffect(() => {
    let active = true;
    loadScapiaData()
      .then((d) => {
        if (!active) return;
        setDataset(d);
        const params = new URLSearchParams(window.location.search);
        if (params.get('tour') === '1') {
          setCinemaMode(true);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load data');
      });
    return () => {
      active = false;
    };
  }, []);

  const stopCinema = useCallback(() => {
    setCinemaMode(false);
  }, []);

  const selectChapter = useCallback(
    (nextChapter: ChapterId, fromUser = true) => {
      if (fromUser) stopCinema();
      setChapter(nextChapter);
      setActiveTab(getTabForChapter(nextChapter));
    },
    [stopCinema]
  );

  const handleSelectTab = useCallback(
    (tabId: ExecutiveTabId) => {
      stopCinema();
      const tab = EXECUTIVE_TABS.find((t) => t.id === tabId);
      if (!tab) return;
      setActiveTab(tabId);
      if (!tab.chapters.includes(chapter)) {
        setChapter(tab.defaultChapter);
      }
      if (layoutMode === 'stage-only') {
        setLayoutMode('split');
      }
    },
    [chapter, layoutMode, stopCinema]
  );

  const stepChapter = useCallback(
    (delta: 1 | -1) => {
      const idx = CHAPTER_STEP_ORDER.indexOf(chapter);
      const nextIdx =
        (idx + delta + CHAPTER_STEP_ORDER.length) % CHAPTER_STEP_ORDER.length;
      selectChapter(CHAPTER_STEP_ORDER[nextIdx], true);
    },
    [chapter, selectChapter]
  );

  // Month timeline play loop
  useEffect(() => {
    if (!isPlaying || !dataset) return;
    const id = window.setInterval(() => {
      setMonthIndex((prev) => (prev + 1) % dataset.series.months.length);
    }, 450);
    return () => window.clearInterval(id);
  }, [isPlaying, dataset]);

  // Demo Tour auto-cycle (7 seconds per curated scene)
  useEffect(() => {
    if (!cinemaMode || !dataset) {
      setCinemaProgress(0);
      return;
    }

    setIsPlaying(false);
    const totalMs = CINEMA_SCENES.length * SCENE_DURATION_MS;
    const start = performance.now();
    let lastSceneIdx = -1;

    const applyScene = (sceneIdx: number) => {
      const s = CINEMA_SCENES[sceneIdx];
      setChapter(s.chapter);
      setActiveTab(getTabForChapter(s.chapter));
      setCameraView(s.cameraView);
      setMonthIndex(s.monthIndex);
      setSelectedCity(s.selectedCity);
      setSelectedRouteIndex(null);
      setRewardPct(s.rewardPct);
      setCutoff(s.cutoff);
    };

    applyScene(0);
    lastSceneIdx = 0;

    const timer = window.setInterval(() => {
      const elapsed = (performance.now() - start) % totalMs;
      setCinemaProgress(elapsed / totalMs);
      const sceneIdx = Math.floor(elapsed / SCENE_DURATION_MS) % CINEMA_SCENES.length;
      if (sceneIdx !== lastSceneIdx) {
        lastSceneIdx = sceneIdx;
        applyScene(sceneIdx);
      }
    }, 120);

    return () => window.clearInterval(timer);
  }, [cinemaMode, dataset]);

  // Global keyboard shortcuts (1-5 tabs, <-/-> chapters, T tour, Esc clear)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.key >= '1' && e.key <= '5') {
        const tab = EXECUTIVE_TABS[Number(e.key) - 1];
        if (tab) handleSelectTab(tab.id);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepChapter(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepChapter(-1);
      } else if (e.key === 't' || e.key === 'T') {
        setCinemaMode((v) => !v);
      } else if (e.key === 'Escape') {
        if (cinemaMode) setCinemaMode(false);
        setSelectedCity(null);
        setSelectedRouteIndex(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cinemaMode, handleSelectTab, stepChapter]);

  const activeTabConfig = useMemo(
    () => EXECUTIVE_TABS.find((t) => t.id === activeTab) ?? EXECUTIVE_TABS[0],
    [activeTab]
  );

  const selectedRouteLabel = useMemo(() => {
    if (!dataset || selectedRouteIndex === null) return null;
    const r = dataset.routes[selectedRouteIndex];
    return r ? `${r.origin} → ${r.destination}` : null;
  }, [dataset, selectedRouteIndex]);

  if (error) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#0B1424] p-6 text-rose-300">
        Failed to load Scapia dataset: {error}
      </div>
    );
  }

  if (!dataset) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#0B1424] p-6 text-[14px] text-slate-300">
        Loading Scapia Control Tower…
      </div>
    );
  }

  const panelWidthClass =
    layoutMode === 'focus-data'
      ? 'w-full md:w-[62%]'
      : 'w-full md:w-[45%]';

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#0B1424] text-slate-900">
      <Header
        data={dataset}
        monthIndex={monthIndex}
        selectedCity={selectedCity}
        rewardPct={rewardPct}
        cutoff={cutoff}
        activeChapter={chapter}
        layoutMode={layoutMode}
        cinemaMode={cinemaMode}
        cinemaProgress={cinemaProgress}
        onChangeLayoutMode={(mode) => {
          stopCinema();
          setLayoutMode(mode);
        }}
        onToggleCinemaMode={() => setCinemaMode((v) => !v)}
      />

      <JourneyRibbon activeTab={activeTab} onSelectTab={handleSelectTab} />

      <main className="relative flex-1 min-h-0 w-full overflow-hidden">
        {/* Continuous Full-Bleed 3D Stage */}
        <div className="absolute inset-0 z-0">
          <Suspense fallback={<StageSkeleton />}>
            <Stage
              data={dataset}
              monthIndex={monthIndex}
              selectedCity={selectedCity}
              selectedRouteIndex={selectedRouteIndex}
              chapter={chapter}
              rewardPct={rewardPct}
              cutoff={cutoff}
              layoutMode={layoutMode}
              cameraView={cameraView}
              isPlaying={isPlaying}
              onTogglePlay={() => {
                stopCinema();
                setIsPlaying((v) => !v);
              }}
              onSelectMonth={(m) => {
                stopCinema();
                setIsPlaying(false);
                setMonthIndex(m);
              }}
              onSelectCity={(city) => {
                stopCinema();
                setSelectedCity(city);
                setSelectedRouteIndex(null);
              }}
              onSelectRoute={(idx) => {
                stopCinema();
                setSelectedRouteIndex(idx);
                setSelectedCity(null);
              }}
              onResetView={() => {
                stopCinema();
                setSelectedCity(null);
                setSelectedRouteIndex(null);
                setCameraView('auto');
              }}
              onRestorePanel={() => setLayoutMode('split')}
              onUserInteract={stopCinema}
            />
          </Suspense>
        </div>

        {/* Frosted Translucent Executive Control Panel */}
        {layoutMode !== 'stage-only' && (
          <aside
            aria-label="Analytics control panel"
            data-testid="control-panel"
            className={`absolute top-0 right-0 bottom-0 z-20 flex flex-col border-l border-slate-200/90 bg-white/94 shadow-2xl backdrop-blur-md transition-[width] duration-300 ${panelWidthClass}`}
          >
            {/* Sub-tab Switcher + Chapter Navigation Bar */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200/90 bg-slate-50/90 px-4 py-2.5">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {activeTabConfig.chapters.length > 1 ? (
                  <div
                    className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs"
                    role="tablist"
                    aria-label={`${activeTabConfig.label} sub-views`}
                  >
                    {activeTabConfig.chapters.map((chId) => {
                      const meta = CHAPTERS[chId - 1];
                      const isCurrent = chapter === chId;
                      return (
                        <button
                          key={chId}
                          type="button"
                          role="tab"
                          aria-selected={isCurrent}
                          data-testid={`subtab-${chId}`}
                          onClick={() => selectChapter(chId, true)}
                          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium whitespace-nowrap transition ${
                            isCurrent
                              ? 'bg-slate-900 text-white shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <span
                            className={`font-mono-num text-[11px] ${
                              isCurrent ? 'text-sky-300' : 'text-slate-400'
                            }`}
                          >
                            {meta.num}
                          </span>
                          <span>{meta.short}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-800">
                    <span className="font-mono-num text-indigo-600">00</span>
                    <span>Overview</span>
                  </div>
                )}

                {(selectedCity || selectedRouteLabel) && (
                  <button
                    type="button"
                    onClick={() => {
                      stopCinema();
                      setSelectedCity(null);
                      setSelectedRouteIndex(null);
                    }}
                    data-testid="panel-clear-selection"
                    className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11.5px] font-medium text-indigo-700 whitespace-nowrap transition hover:bg-indigo-100"
                    title="Clear selection"
                  >
                    <span>{selectedCity ?? selectedRouteLabel}</span>
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => stepChapter(-1)}
                  data-testid="step-prev"
                  aria-label="Previous chapter"
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepChapter(1)}
                  data-testid="step-next"
                  aria-label="Next chapter"
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Active Chapter Content */}
            <div className="panel-scroll flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">
              <Suspense fallback={<ChapterSkeleton />}>
                {chapter === 0 && (
                  <Overview
                    data={dataset}
                    monthIndex={monthIndex}
                    selectedCity={selectedCity}
                    layoutMode={layoutMode}
                  />
                )}
                {chapter === 1 && (
                  <Chapter01
                    data={dataset}
                    monthIndex={monthIndex}
                    selectedCity={selectedCity}
                    layoutMode={layoutMode}
                    onSelectCity={(city) => {
                      stopCinema();
                      setSelectedCity(city);
                      setSelectedRouteIndex(null);
                    }}
                    onSelectMonth={(m) => {
                      stopCinema();
                      setIsPlaying(false);
                      setMonthIndex(m);
                    }}
                  />
                )}
                {chapter === 2 && (
                  <Chapter02
                    data={dataset}
                    monthIndex={monthIndex}
                    selectedCity={selectedCity}
                    layoutMode={layoutMode}
                    onSelectCity={(city) => {
                      stopCinema();
                      setSelectedCity(city);
                      setSelectedRouteIndex(null);
                    }}
                    onSelectMonth={(m) => {
                      stopCinema();
                      setIsPlaying(false);
                      setMonthIndex(m);
                    }}
                  />
                )}
                {chapter === 3 && (
                  <Chapter03
                    data={dataset}
                    monthIndex={monthIndex}
                    selectedCity={selectedCity}
                    selectedRouteIndex={selectedRouteIndex}
                    layoutMode={layoutMode}
                    onSelectRoute={(idx) => {
                      stopCinema();
                      setSelectedRouteIndex(idx);
                      setSelectedCity(null);
                    }}
                    onSelectMonth={(m) => {
                      stopCinema();
                      setIsPlaying(false);
                      setMonthIndex(m);
                    }}
                  />
                )}
                {chapter === 4 && (
                  <Chapter04
                    data={dataset}
                    monthIndex={monthIndex}
                    selectedCity={selectedCity}
                    layoutMode={layoutMode}
                    onSelectMonth={(m) => {
                      stopCinema();
                      setIsPlaying(false);
                      setMonthIndex(m);
                    }}
                  />
                )}
                {chapter === 5 && (
                  <Chapter05
                    data={dataset}
                    monthIndex={monthIndex}
                    rewardPct={rewardPct}
                    cutoff={cutoff}
                    layoutMode={layoutMode}
                    onChangeReward={(val) => {
                      stopCinema();
                      setRewardPct(val);
                    }}
                    onChangeCutoff={(val) => {
                      stopCinema();
                      setCutoff(val);
                    }}
                  />
                )}
                {chapter === 6 && (
                  <Chapter06
                    data={dataset}
                    monthIndex={monthIndex}
                    selectedCity={selectedCity}
                    layoutMode={layoutMode}
                    onSelectMonth={(m) => {
                      stopCinema();
                      setIsPlaying(false);
                      setMonthIndex(m);
                    }}
                  />
                )}
                {chapter === 7 && (
                  <Chapter07
                    data={dataset}
                    monthIndex={monthIndex}
                    selectedCity={selectedCity}
                    layoutMode={layoutMode}
                  />
                )}
                {chapter === 8 && (
                  <Chapter08
                    data={dataset}
                    monthIndex={monthIndex}
                    layoutMode={layoutMode}
                    onSelectMonth={(m) => {
                      stopCinema();
                      setIsPlaying(false);
                      setMonthIndex(m);
                    }}
                  />
                )}
              </Suspense>
            </div>

            {/* Compact Panel Footer */}
            <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-200/90 bg-slate-50/90 px-4 py-2 text-[11px] text-slate-500">
              <span>Scapia Portfolio Desk</span>
              <span>Figures in INR (₹ Cr = 10M)</span>
            </footer>
          </aside>
        )}
      </main>
    </div>
  );
}
