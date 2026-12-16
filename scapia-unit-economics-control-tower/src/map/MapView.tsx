import { MapboxOverlay } from '@deck.gl/mapbox';
import { AttributionControl, Map as MapLibreMap, type IControl } from 'maplibre-gl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import {
  ScapiaDataset,
  getBestWhatIf,
  getCityAt,
  getRouteAt,
  getWhatIf,
} from '../data';
import { MODULES, ModuleId } from '../store';
import { ThemeMode } from '../theme';
import { AmbientFlight, buildAircraftLayers } from './aircraft';
import { applyThemeToBaseLayers, createBaseStyle } from './baseLayers';
import {
  flyToCity,
  flyToIndia,
  flyToRoute,
  flyToTravelOverview,
  flyToWorstHotspot,
  getShellPadding,
} from './camera';
import { buildFlightArcLayers } from './flights';
import { buildBeaconOnlyLayers, buildHexCatchmentLayers } from './hexCatchments';
import { buildLabelAndAirportLayers } from './labels';
import { enableTerrainAndSky } from './terrain';

interface MapViewProps {
  data: ScapiaDataset;
  module: ModuleId;
  monthIndex: number;
  theme: ThemeMode;
  selectedCity: string | null;
  comparedCity: string | null;
  selectedRoute: number | null;
  rewardPct: number;
  cutoff: number;
  sheetCollapsed: boolean;
  cityFocusNonce: number;
  resetNonce: number;
  onSelectCity: (city: string | null, opts?: { focus?: boolean; compare?: boolean }) => void;
  onSelectRoute: (idx: number | null) => void;
  onReset: () => void;
  onTileStatusChange?: (status: { esriOk: boolean; blackMarbleOk: boolean; terrainOk: boolean }) => void;
}

export default function MapView({
  data,
  module,
  monthIndex,
  theme,
  selectedCity,
  comparedCity,
  selectedRoute,
  rewardPct,
  cutoff,
  sheetCollapsed,
  cityFocusNonce,
  resetNonce,
  onSelectCity,
  onSelectRoute,
  onReset,
  onTileStatusChange,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const overlayRef = useRef<MapboxOverlay | null>(null);

  const [mapReady, setMapReady] = useState(false);
  const [pulsePhase, setPulsePhase] = useState(0);
  const [timeSec, setTimeSec] = useState(0);
  const [ambientFlights, setAmbientFlights] = useState<AmbientFlight[]>([]);
  const [hoverText, setHoverText] = useState<string | null>(null);

  const tileStatusRef = useRef({ esriOk: true, blackMarbleOk: true, terrainOk: true });
  const reducedMotion = useMemo(
    () => (typeof window !== 'undefined' ? window.matchMedia?.('(prefers-reduced-motion: reduce)').matches : false),
    []
  );

  // Latest callbacks ref
  const cbRef = useRef({ onSelectCity, onSelectRoute });
  cbRef.current = { onSelectCity, onSelectRoute };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = new MapLibreMap({
      container,
      style: createBaseStyle(theme),
      center: [38, 16],
      zoom: 1.55,
      pitch: 12,
      bearing: 0,
      minZoom: 1.2,
      maxZoom: 16,
      maxPitch: 70,
      attributionControl: false,
      canvasContextAttributes: { antialias: true },
    });

    map.addControl(new AttributionControl({ compact: true }), 'bottom-right');

    const overlay = new MapboxOverlay({
      interleaved: false,
      layers: [],
      getCursor: ({ isHovering }) => (isHovering ? 'pointer' : 'grab'),
      onHover: (info) => {
        const obj = info.object as { cityName?: string; origin?: string; destination?: string } | undefined;
        if (!obj) {
          setHoverText(null);
          return;
        }
        if (obj.cityName) setHoverText(`${obj.cityName} · Click to inspect · Shift-click to compare`);
        else if (obj.origin && obj.destination) setHoverText(`${obj.origin} → ${obj.destination}`);
        else setHoverText(null);
      },
    });
    // MapLibre v6 moved/encapsulated map.transform; @deck.gl/mapbox reads map.transform.elevation in terrain mode
    const mapWithTransform = map as unknown as {
      transform?: { elevation: number; height: number };
    };
    if (!mapWithTransform.transform) {
      Object.defineProperty(mapWithTransform, 'transform', {
        configurable: true,
        get() {
          return {
            elevation: 0,
            height: map.getContainer()?.clientHeight || 720,
          };
        },
      });
    }

    map.addControl(overlay as unknown as IControl);

    mapRef.current = map;
    overlayRef.current = overlay;

    let openingActive = !reducedMotion;
    let spinRaf = 0;

    const cancelOpening = () => {
      if (!openingActive) return;
      openingActive = false;
      cancelAnimationFrame(spinRaf);
    };

    map.on('error', (ev: unknown) => {
      const srcId = (ev as { sourceId?: string }).sourceId;
      if (srcId === 'esri-imagery' && tileStatusRef.current.esriOk) {
        tileStatusRef.current.esriOk = false;
        console.warn('[Tile Fallback] Esri World Imagery failed; switching to Blue Marble.');
        applyThemeToBaseLayers(map, theme, true, !tileStatusRef.current.blackMarbleOk);
        onTileStatusChange?.({ ...tileStatusRef.current });
      } else if (srcId === 'black-marble' && tileStatusRef.current.blackMarbleOk) {
        tileStatusRef.current.blackMarbleOk = false;
        console.warn('[Tile Fallback] NASA Black Marble failed; keeping darkened Esri base.');
        applyThemeToBaseLayers(map, theme, !tileStatusRef.current.esriOk, true);
        onTileStatusChange?.({ ...tileStatusRef.current });
      } else if (srcId === 'terrain-dem' && tileStatusRef.current.terrainOk) {
        tileStatusRef.current.terrainOk = false;
        console.warn('[Tile Fallback] Terrarium terrain failed; disabling terrain extrusion.');
        enableTerrainAndSky(map, theme, true);
        onTileStatusChange?.({ ...tileStatusRef.current });
      }
    });

    map.on('load', () => {
      enableTerrainAndSky(map, theme, !tileStatusRef.current.terrainOk);
      applyThemeToBaseLayers(map, theme, !tileStatusRef.current.esriOk, !tileStatusRef.current.blackMarbleOk);
      setMapReady(true);

      const padding = getShellPadding(sheetCollapsed);
      if (reducedMotion) {
        flyToIndia(map, padding, 0);
        return;
      }

      // 2.8s globe-to-India opening shot (skippable by any click)
      const spinStart = performance.now();
      const spinStep = () => {
        if (!openingActive) return;
        const dt = performance.now() - spinStart;
        if (dt < 750) {
          map.setCenter([38 + (dt / 750) * 14, 17]);
          spinRaf = requestAnimationFrame(spinStep);
        } else {
          openingActive = false;
          flyToIndia(map, getShellPadding(sheetCollapsed), 2050);
        }
      };
      spinRaf = requestAnimationFrame(spinStep);
    });

    map.on('mousedown', cancelOpening);
    map.on('touchstart', cancelOpening);

    return () => {
      cancelAnimationFrame(spinRaf);
      map.remove();
      mapRef.current = null;
      overlayRef.current = null;
    };
  }, []);

  // Theme crossfade on base layers & sky
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    applyThemeToBaseLayers(map, theme, !tileStatusRef.current.esriOk, !tileStatusRef.current.blackMarbleOk);
    enableTerrainAndSky(map, theme, !tileStatusRef.current.terrainOk);
  }, [theme, mapReady]);

  // Optional OpenSky ambient traffic every 20s (progressive enhancement, fails silently)
  useEffect(() => {
    let alive = true;
    const fetchAmbient = async () => {
      try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 4000);
        const res = await fetch(
          'https://opensky-network.org/api/states/all?lamin=6&lomin=68&lamax=36&lomax=98',
          { signal: ctrl.signal }
        );
        clearTimeout(tid);
        if (!res.ok || !alive) return;
        const json = (await res.json()) as { states?: unknown[][] };
        if (!Array.isArray(json.states) || !alive) return;
        const pts: AmbientFlight[] = [];
        for (const s of json.states) {
          const lon = typeof s[5] === 'number' ? s[5] : null;
          const lat = typeof s[6] === 'number' ? s[6] : null;
          if (lon !== null && lat !== null) pts.push({ lon, lat });
          if (pts.length >= 120) break;
        }
        setAmbientFlights(pts);
      } catch {
        // Silently skip on block/timeout
      }
    };
    fetchAmbient();
    const id = window.setInterval(fetchAmbient, 20000);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, []);

  // Animation ticker for aircraft & beacon/risk pulses (yields between frames so UI stays responsive)
  useEffect(() => {
    if (reducedMotion) return;
    const needsPlaneAnim = module === 'travel' || selectedRoute !== null;
    const needsPulseAnim = module === 'acquire' || module === 'risk';
    if (!needsPlaneAnim && !needsPulseAnim) return;

    let timer = 0;
    const start = performance.now();

    const tick = () => {
      if (!document.hidden) {
        const elapsedSec = (performance.now() - start) / 1000;
        if (needsPlaneAnim) setTimeSec(elapsedSec);
        if (needsPulseAnim) setPulsePhase((elapsedSec / 2.4) % 1);
      }
      timer = window.setTimeout(() => {
        requestAnimationFrame(tick);
      }, needsPlaneAnim ? 120 : 220);
    };

    timer = window.setTimeout(() => {
      requestAnimationFrame(tick);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [module, selectedRoute, reducedMotion]);

  const cities = useMemo(() => getCityAt(data, monthIndex), [data, monthIndex]);
  const routes = useMemo(() => getRouteAt(data, monthIndex), [data, monthIndex]);
  const whatIf = useMemo(
    () => getWhatIf(data, monthIndex, rewardPct, cutoff),
    [data, monthIndex, rewardPct, cutoff]
  );
  const defaultWhatIf = useMemo(() => getWhatIf(data, monthIndex, 10, 700), [data, monthIndex]);
  const partnerMix = data.partner_network_mix[monthIndex];

  // Camera updates when module / selection / reset changes
  const cameraModeRef = useRef<'india' | 'travel' | 'risk' | 'city' | 'route'>('india');
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const padding = getShellPadding(sheetCollapsed);
    const dur = (ms: number) => (reducedMotion ? 0 : ms);

    if (selectedRoute !== null) {
      cameraModeRef.current = 'route';
      const r = routes[selectedRoute];
      if (r) flyToRoute(map, r, padding, dur(1100));
      return;
    }

    if (selectedCity && cityFocusNonce > 0) {
      cameraModeRef.current = 'city';
      const c = cities.find((it) => it.name === selectedCity);
      if (c) flyToCity(map, c, padding, 9.8, dur(1100));
      return;
    }

    if (module === 'travel') {
      if (cameraModeRef.current !== 'travel') {
        cameraModeRef.current = 'travel';
        flyToTravelOverview(map, routes, padding, dur(1200));
      }
    } else if (module === 'risk') {
      if (cameraModeRef.current !== 'risk') {
        cameraModeRef.current = 'risk';
        flyToWorstHotspot(map, cities, padding, dur(1100));
      }
    } else if (cameraModeRef.current !== 'india') {
      cameraModeRef.current = 'india';
      flyToIndia(map, padding, dur(950));
    }
  }, [module, selectedRoute, cityFocusNonce, mapReady, sheetCollapsed, reducedMotion]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || resetNonce === 0) return;
    cameraModeRef.current = 'india';
    flyToIndia(map, getShellPadding(sheetCollapsed), reducedMotion ? 0 : 900);
  }, [resetNonce, mapReady, sheetCollapsed, reducedMotion]);

  const { hexLayers } = useMemo(
    () =>
      buildHexCatchmentLayers({
        cities,
        module,
        theme,
        selectedCity,
        comparedCity,
        whatIf,
        defaultWhatIf,
        partnerMix,
        pulsePhase: 0,
        onSelectCity: (city, isCompare) => cbRef.current.onSelectCity(city, { compare: isCompare }),
        onDoubleClickCity: (city) => cbRef.current.onSelectCity(city, { focus: true }),
      }),
    [cities, module, theme, selectedCity, comparedCity, whatIf, defaultWhatIf, partnerMix]
  );

  const beaconLayers = useMemo(
    () =>
      buildBeaconOnlyLayers({
        cities,
        module,
        theme,
        selectedCity,
        comparedCity,
        pulsePhase,
      }),
    [cities, module, theme, selectedCity, comparedCity, pulsePhase]
  );

  const flightLayers = useMemo(
    () =>
      buildFlightArcLayers({
        routes,
        module,
        theme,
        selectedCity,
        selectedRoute,
        onSelectRoute: (idx) => cbRef.current.onSelectRoute(idx),
      }),
    [routes, module, theme, selectedCity, selectedRoute]
  );

  const labelLayers = useMemo(
    () =>
      buildLabelAndAirportLayers({
        cities,
        routes,
        module,
        theme,
        selectedCity,
        comparedCity,
        selectedRoute,
        onSelectCity: (city, isCompare) => cbRef.current.onSelectCity(city, { compare: isCompare }),
        onSelectRoute: (idx) => cbRef.current.onSelectRoute(idx),
      }),
    [cities, routes, module, theme, selectedCity, comparedCity, selectedRoute]
  );

  const aircraftLayers = useMemo(
    () =>
      buildAircraftLayers({
        routes,
        module,
        theme,
        selectedRoute,
        selectedCity,
        timeSec,
        reducedMotion,
        ambientFlights,
      }),
    [routes, module, theme, selectedRoute, selectedCity, timeSec, reducedMotion, ambientFlights]
  );

  // Update deck.gl layers
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    overlay.setProps({
      layers: [...beaconLayers, ...hexLayers, ...flightLayers, ...aircraftLayers, ...labelLayers] as never[],
    });
  }, [beaconLayers, hexLayers, flightLayers, aircraftLayers, labelLayers]);

  const activeMeta = useMemo(
    () => MODULES.find((m) => m.id === module) ?? MODULES[0],
    [module]
  );
  const bestWhatIf = useMemo(() => getBestWhatIf(data, monthIndex), [data, monthIndex]);
  const activeRouteObj = selectedRoute !== null ? routes[selectedRoute] ?? null : null;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[var(--space-0)]">
      <div ref={containerRef} className="h-full w-full" data-testid="map-canvas" />

      {/* Top-left Lens Legend overlay (positioned clear of Rail & TopBar) */}
      <div
        className="glass-surface pointer-events-none absolute top-[66px] left-[88px] z-10 hidden max-w-[248px] px-3.5 py-2.5 md:block"
        data-testid="map-legend"
      >
        <div className="text-[12px] font-semibold text-[var(--ivory)]">{activeMeta.lensTitle}</div>
        <div className="mt-0.5 text-[12px] text-[var(--ivory-2)]">{activeMeta.lensHeight}</div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          {activeMeta.ticks.map((t) => (
            <span key={t.label} className="inline-flex items-center gap-1.5 text-[12px] text-[var(--ivory-2)]">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: t.colorVar }}
              />
              {t.label}
            </span>
          ))}
        </div>
        <div className="mt-1.5 border-t border-[var(--glass-line)] pt-1 text-[12px] text-[var(--ivory-3)]">
          {module === 'travel'
            ? 'Modelled Scapia bookings'
            : module === 'reward'
              ? `Peak: ${bestWhatIf.rewardPct}% / ${bestWhatIf.cutoff}`
              : 'Modelled catchment'}
        </div>
      </div>

      {/* Top-right Selection Chips + Reset view */}
      <div
        className="absolute top-[66px] z-10 flex flex-wrap items-center justify-end gap-2 transition-[right] duration-300"
        style={{
          right:
            typeof window !== 'undefined' && window.innerWidth < 900
              ? 12
              : sheetCollapsed
                ? 20
                : typeof window !== 'undefined' && window.innerWidth >= 1920
                  ? 496
                  : 416,
        }}
        data-testid="map-selection-chips"
      >
        {selectedCity && (
          <button
            type="button"
            onClick={() => onSelectCity(null)}
            className="glass-surface inline-flex h-8 items-center gap-1.5 px-3 text-[12px] font-semibold text-[var(--ivory)] hover:border-[var(--violet-hi)]"
          >
            <span>{selectedCity}</span>
            <X className="h-3.5 w-3.5 text-[var(--ivory-2)]" />
          </button>
        )}
        {comparedCity && (
          <button
            type="button"
            onClick={() => onSelectCity(comparedCity, { compare: true })}
            className="glass-surface inline-flex h-8 items-center gap-1.5 px-3 text-[12px] font-semibold text-[var(--mint)] hover:border-[var(--mint)]"
          >
            <span>vs {comparedCity}</span>
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        {activeRouteObj && (
          <button
            type="button"
            onClick={() => onSelectRoute(null)}
            className="glass-surface inline-flex h-8 items-center gap-1.5 px-3 text-[12px] font-semibold text-[var(--sunrise-b)]"
          >
            <span>
              {activeRouteObj.origin} → {activeRouteObj.destination}
            </span>
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset map camera"
          className="glass-surface inline-flex h-8 items-center gap-1.5 px-2.5 text-[12px] font-medium text-[var(--ivory-2)] hover:text-[var(--ivory)]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Subtle hover status hint bottom-left */}
      {hoverText && (
        <div className="glass-surface pointer-events-none absolute bottom-[104px] left-[88px] z-10 hidden px-3 py-1.5 text-[12px] text-[var(--ivory)] md:block">
          {hoverText}
        </div>
      )}
    </div>
  );
}
