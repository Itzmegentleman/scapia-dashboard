import type { Map as MapLibreMap } from 'maplibre-gl';
import { ThemeMode } from '../theme';

export function enableTerrainAndSky(map: MapLibreMap, theme: ThemeMode, terrainFailed: boolean) {
  try {
    if (!terrainFailed && map.getSource('terrain-dem')) {
      map.setTerrain({ source: 'terrain-dem', exaggeration: 1.6 });
    } else {
      map.setTerrain(null);
    }
  } catch (err) {
    console.warn('[Terrain] Failed to enable terrain:', err);
  }

  try {
    const isNight = theme === 'night';
    map.setSky({
      'sky-color': isNight ? '#05071A' : '#CFE3F7',
      'sky-horizon-blend': 0.55,
      'horizon-color': isNight ? '#1B2D5C' : '#F4EFE6',
      'horizon-fog-blend': 0.65,
      'fog-color': isNight ? '#0A102A' : '#EFE9DC',
      'fog-ground-blend': 0.45,
      'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1.0, 5, 0.72, 8, 0.15],
    });
  } catch (err) {
    console.warn('[Sky] Sky/atmosphere unsupported in current context:', err);
  }
}
