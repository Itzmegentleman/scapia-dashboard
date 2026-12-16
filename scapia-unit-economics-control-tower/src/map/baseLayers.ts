import type { Map as MapLibreMap, StyleSpecification } from 'maplibre-gl';
import { ThemeMode } from '../theme';

export const ESRI_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

export const BLACK_MARBLE_TILE_URL =
  'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png';

export const BLUE_MARBLE_FALLBACK_URL =
  'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/2004-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg';

export const TERRARIUM_TILE_URL =
  'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';

export const IMAGERY_ATTRIBUTIONS = [
  {
    name: 'Esri World Imagery',
    credit: 'Imagery © Esri, Maxar, Earthstar Geographics',
    url: ESRI_TILE_URL,
  },
  {
    name: 'NASA Black Marble',
    credit: 'NASA GIBS / VIIRS Black Marble',
    url: BLACK_MARBLE_TILE_URL,
  },
  {
    name: 'NASA Blue Marble (Fallback)',
    credit: 'NASA GIBS / BlueMarble ShadedRelief Bathymetry',
    url: BLUE_MARBLE_FALLBACK_URL,
  },
  {
    name: 'AWS Terrarium Terrain',
    credit: 'Mapzen / AWS Open Elevation Terrarium',
    url: TERRARIUM_TILE_URL,
  },
];

export function createBaseStyle(theme: ThemeMode): StyleSpecification {
  const isNight = theme === 'night';
  return {
    version: 8,
    projection: { type: 'globe' },
    sources: {
      'esri-imagery': {
        type: 'raster',
        tiles: [ESRI_TILE_URL],
        tileSize: 256,
        maxzoom: 17,
        attribution: 'Imagery © Esri, Maxar, Earthstar Geographics',
      },
      'black-marble': {
        type: 'raster',
        tiles: [BLACK_MARBLE_TILE_URL],
        tileSize: 256,
        maxzoom: 8,
        attribution: 'NASA GIBS / VIIRS Black Marble',
      },
      'blue-marble-fallback': {
        type: 'raster',
        tiles: [BLUE_MARBLE_FALLBACK_URL],
        tileSize: 256,
        maxzoom: 8,
        attribution: 'NASA GIBS / Blue Marble',
      },
      'terrain-dem': {
        type: 'raster-dem',
        tiles: [TERRARIUM_TILE_URL],
        tileSize: 256,
        maxzoom: 12,
        encoding: 'terrarium',
      },
    },
    layers: [
      {
        id: 'background-space',
        type: 'background',
        paint: {
          'background-color': isNight ? '#05071A' : '#E7E1D5',
        },
      },
      {
        id: 'blue-marble-base',
        type: 'raster',
        source: 'blue-marble-fallback',
        paint: {
          'raster-opacity': 0,
          'raster-opacity-transition': { duration: 400 },
        },
      },
      {
        id: 'esri-satellite',
        type: 'raster',
        source: 'esri-imagery',
        paint: {
          'raster-opacity': 1,
          'raster-brightness-max': isNight ? 0.28 : 1.0,
          'raster-saturation': isNight ? -0.5 : 0.0,
          'raster-contrast': isNight ? 0.12 : 0.04,
          'raster-brightness-max-transition': { duration: 500 },
          'raster-saturation-transition': { duration: 500 },
        },
      },
      {
        id: 'hillshade-relief',
        type: 'hillshade',
        source: 'terrain-dem',
        paint: {
          'hillshade-exaggeration': isNight ? 0.28 : 0.36,
          'hillshade-shadow-color': isNight ? '#040614' : '#3C2D60',
          'hillshade-highlight-color': isNight ? '#4F4680' : '#FFFDF8',
          'hillshade-accent-color': isNight ? '#1E1A42' : '#B7AEE0',
        },
      },
      {
        id: 'nasa-black-marble',
        type: 'raster',
        source: 'black-marble',
        paint: {
          // Fade night lights gently as user zooms into street-level satellite
          'raster-opacity': isNight
            ? ['interpolate', ['linear'], ['zoom'], 6.5, 0.92, 9.5, 0.18, 11.5, 0]
            : 0,
          'raster-brightness-min': 0.04,
          'raster-contrast': 0.18,
          'raster-opacity-transition': { duration: 500 },
        },
      },
    ],
  };
}

export function applyThemeToBaseLayers(map: MapLibreMap, theme: ThemeMode, esriFailed: boolean, blackMarbleFailed: boolean) {
  if (!map.isStyleLoaded()) return;
  const isNight = theme === 'night';

  if (map.getLayer('background-space')) {
    map.setPaintProperty('background-space', 'background-color', isNight ? '#05071A' : '#E7E1D5');
  }
  if (map.getLayer('esri-satellite')) {
    map.setPaintProperty('esri-satellite', 'raster-opacity', esriFailed ? 0 : 1);
    map.setPaintProperty('esri-satellite', 'raster-brightness-max', isNight ? 0.28 : 1.0);
    map.setPaintProperty('esri-satellite', 'raster-saturation', isNight ? -0.5 : 0.0);
  }
  if (map.getLayer('blue-marble-base')) {
    map.setPaintProperty('blue-marble-base', 'raster-opacity', esriFailed ? (isNight ? 0.35 : 0.95) : 0);
  }
  if (map.getLayer('nasa-black-marble')) {
    map.setPaintProperty(
      'nasa-black-marble',
      'raster-opacity',
      isNight && !blackMarbleFailed
        ? ['interpolate', ['linear'], ['zoom'], 6.5, 0.92, 9.5, 0.18, 11.5, 0]
        : 0
    );
  }
  if (map.getLayer('hillshade-relief')) {
    map.setPaintProperty('hillshade-relief', 'hillshade-exaggeration', isNight ? 0.28 : 0.36);
    map.setPaintProperty('hillshade-relief', 'hillshade-shadow-color', isNight ? '#040614' : '#3C2D60');
    map.setPaintProperty('hillshade-relief', 'hillshade-highlight-color', isNight ? '#4F4680' : '#FFFDF8');
  }
}
