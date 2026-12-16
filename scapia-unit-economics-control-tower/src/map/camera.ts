import type { Map as MapLibreMap, PaddingOptions } from 'maplibre-gl';
import { CitySnapshot, RouteSnapshot } from '../data';

export function getShellPadding(sheetCollapsed: boolean): PaddingOptions {
  const w = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const h = typeof window !== 'undefined' ? window.innerHeight : 900;
  if (w < 900) {
    return {
      top: 56,
      bottom: Math.round(h * 0.34),
      left: 16,
      right: 16,
    };
  }
  const sheetW = sheetCollapsed ? 16 : w >= 1920 ? 496 : 416;
  const timeH = h < 700 ? 64 : 96;
  return {
    top: 58,
    bottom: timeH,
    left: 84,
    right: sheetW,
  };
}

export function flyToIndia(map: MapLibreMap, padding: PaddingOptions, duration = 1100) {
  map.flyTo({
    center: [79.0, 22.0],
    zoom: 4.3,
    pitch: 48,
    bearing: -8,
    padding,
    duration,
  });
}

export function flyToCity(
  map: MapLibreMap,
  city: { lat: number; lon: number },
  padding: PaddingOptions,
  zoom = 9.8,
  duration = 1100
) {
  map.flyTo({
    center: [city.lon, city.lat],
    zoom,
    pitch: 60,
    bearing: 12,
    padding,
    duration,
  });
}

export function flyToRoute(
  map: MapLibreMap,
  route: RouteSnapshot,
  padding: PaddingOptions,
  duration = 1100
) {
  const minLon = Math.min(route.originLon, route.destLon);
  const maxLon = Math.max(route.originLon, route.destLon);
  const minLat = Math.min(route.originLat, route.destLat);
  const maxLat = Math.max(route.originLat, route.destLat);

  const padExtra = route.kind === 'international' ? 60 : 38;
  map.fitBounds(
    [
      [minLon - 2, minLat - 2],
      [maxLon + 2, maxLat + 2],
    ],
    {
      padding: {
        top: (padding.top ?? 58) + padExtra,
        bottom: (padding.bottom ?? 96) + padExtra,
        left: (padding.left ?? 84) + padExtra,
        right: (padding.right ?? 416) + padExtra,
      },
      pitch: 42,
      bearing: 0,
      duration,
      maxZoom: 6.5,
    }
  );
}

export function flyToTravelOverview(
  map: MapLibreMap,
  routes: RouteSnapshot[],
  padding: PaddingOptions,
  duration = 1200
) {
  if (!routes.length) return;
  let minLon = 68;
  let maxLon = 98;
  let minLat = 6;
  let maxLat = 36;
  for (const r of routes) {
    minLon = Math.min(minLon, r.destLon, r.originLon);
    maxLon = Math.max(maxLon, r.destLon, r.originLon);
    minLat = Math.min(minLat, r.destLat, r.originLat);
    maxLat = Math.max(maxLat, r.destLat, r.originLat);
  }
  map.fitBounds(
    [
      [Math.max(-10, minLon - 4), Math.max(-15, minLat - 4)],
      [Math.min(148, maxLon + 4), Math.min(58, maxLat + 4)],
    ],
    {
      padding: {
        top: (padding.top ?? 58) + 24,
        bottom: (padding.bottom ?? 96) + 24,
        left: (padding.left ?? 84) + 24,
        right: (padding.right ?? 416) + 24,
      },
      pitch: 24,
      bearing: 0,
      duration,
      maxZoom: 3.4,
    }
  );
}

export function flyToWorstHotspot(
  map: MapLibreMap,
  cities: CitySnapshot[],
  padding: PaddingOptions,
  duration = 1100
) {
  const worst = [...cities].sort((a, b) => b.dpd30Pct - a.dpd30Pct)[0];
  if (worst) {
    flyToCity(map, worst, padding, 7.2, duration);
  }
}
