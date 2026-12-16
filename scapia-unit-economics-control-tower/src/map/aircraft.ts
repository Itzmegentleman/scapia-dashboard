import { IconLayer, PathLayer, ScatterplotLayer } from '@deck.gl/layers';
import { geoInterpolate } from 'd3';
import { RouteSnapshot } from '../data';
import { ModuleId } from '../store';
import { PALETTES, ThemeMode } from '../theme';

const AIRCRAFT_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M32 2c2 0 3 3 3 7v14l24 14v5L35 33v14l7 5v4l-10-3-10 3v-4l7-5V33L5 42v-5l24-14V9c0-4 1-7 3-7z" fill="#ffffff"/></svg>'
  );

interface AircraftPoint {
  routeIndex: number;
  position: [number, number, number];
  shadowPos: [number, number];
  angle: number;
  size: number;
  trail: [number, number, number][];
}

export interface AmbientFlight {
  lon: number;
  lat: number;
}

function bearingDeg(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const toRad = Math.PI / 180;
  const dLon = (lon2 - lon1) * toRad;
  const y = Math.sin(dLon) * Math.cos(lat2 * toRad);
  const x =
    Math.cos(lat1 * toRad) * Math.sin(lat2 * toRad) -
    Math.sin(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

export function buildAircraftLayers(params: {
  routes: RouteSnapshot[];
  module: ModuleId;
  theme: ThemeMode;
  selectedRoute: number | null;
  selectedCity: string | null;
  timeSec: number;
  reducedMotion: boolean;
  ambientFlights: AmbientFlight[];
}) {
  const { routes, module, theme, selectedRoute, selectedCity, timeSec, reducedMotion, ambientFlights } = params;
  const p = PALETTES[theme];
  const isTravel = module === 'travel';
  const showScapiaPlanes = isTravel || selectedRoute !== null;

  const layers: unknown[] = [];

  // Optional live ADS-B ambient dots
  if (ambientFlights.length > 0 && (isTravel || module === 'overview')) {
    layers.push(
      new ScatterplotLayer<AmbientFlight>({
        id: 'ambient-adsb',
        data: ambientFlights,
        pickable: false,
        radiusUnits: 'pixels',
        getPosition: (d) => [d.lon, d.lat],
        getRadius: 2.6,
        getFillColor: [...p.rgbSky, 89],
      })
    );
  }

  if (!showScapiaPlanes) return layers;

  const planes: AircraftPoint[] = [];
  const MAX_AIRCRAFT = 200;

  for (const r of routes) {
    if (selectedRoute !== null && r.index !== selectedRoute) continue;
    if (selectedCity && r.origin !== selectedCity && r.destination !== selectedCity) continue;

    // Constant N = 1500 bookings per aircraft, minimum 1 per active route
    const count = Math.min(12, Math.max(1, Math.round(r.bookings / 1500)));
    const interp = geoInterpolate([r.originLon, r.originLat], [r.destLon, r.destLat]);
    const speed = r.kind === 'international' ? 0.048 : 0.072;

    for (let k = 0; k < count; k++) {
      if (planes.length >= MAX_AIRCRAFT) break;
      const offset = (k / count + r.index * 0.13) % 1;
      const t = reducedMotion ? offset : (offset + timeSec * speed) % 1;
      const pt = interp(t);
      const nextPt = interp(Math.min(0.999, t + 0.01));
      const alt = Math.sin(t * Math.PI) * (r.kind === 'international' ? 220000 : 95000) + 18000;

      // 20-point fading contrail
      const trail: [number, number, number][] = [];
      for (let s = 19; s >= 0; s--) {
        const ts = Math.max(0, t - s * 0.008);
        const tp = interp(ts);
        const ta = Math.sin(ts * Math.PI) * (r.kind === 'international' ? 220000 : 95000) + 18000;
        trail.push([tp[0], tp[1], ta]);
      }

      const heading = bearingDeg(pt[0], pt[1], nextPt[0], nextPt[1]);
      planes.push({
        routeIndex: r.index,
        position: [pt[0], pt[1], alt],
        shadowPos: [pt[0] + 0.25, pt[1] - 0.2],
        angle: -heading,
        size: selectedRoute === r.index ? 28 : 20,
        trail,
      });
    }
  }

  // Contrails
  layers.push(
    new PathLayer<AircraftPoint>({
      id: 'aircraft-contrails',
      data: planes,
      pickable: false,
      widthUnits: 'pixels',
      getPath: (d) => d.trail,
      getColor: [...p.rgbSunriseB, 110],
      getWidth: 1.5,
      capRounded: true,
    })
  );

  // Soft offset ground shadows
  layers.push(
    new IconLayer<AircraftPoint>({
      id: 'aircraft-shadows',
      data: planes,
      pickable: false,
      sizeUnits: 'pixels',
      getPosition: (d) => d.shadowPos,
      getIcon: () => ({
        url: AIRCRAFT_SVG,
        width: 64,
        height: 64,
        anchorX: 32,
        anchorY: 32,
        mask: true,
      }),
      getSize: (d) => d.size * 0.85,
      getAngle: (d) => d.angle,
      getColor: theme === 'night' ? [5, 7, 26, 110] : [26, 18, 56, 55],
    })
  );

  // Aircraft silhouettes
  layers.push(
    new IconLayer<AircraftPoint>({
      id: 'aircraft-icons',
      data: planes,
      pickable: false,
      sizeUnits: 'pixels',
      getPosition: (d) => d.position,
      getIcon: () => ({
        url: AIRCRAFT_SVG,
        width: 64,
        height: 64,
        anchorX: 32,
        anchorY: 32,
        mask: true,
      }),
      getSize: (d) => d.size,
      getAngle: (d) => d.angle,
      getColor: [...p.rgbIvory, 245],
    })
  );

  return layers;
}
