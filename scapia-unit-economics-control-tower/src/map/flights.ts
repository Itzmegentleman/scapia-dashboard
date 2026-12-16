import { ArcLayer } from '@deck.gl/layers';
import { RouteSnapshot } from '../data';
import { ModuleId } from '../store';
import { PALETTES, ThemeMode } from '../theme';

export function buildFlightArcLayers(params: {
  routes: RouteSnapshot[];
  module: ModuleId;
  theme: ThemeMode;
  selectedCity: string | null;
  selectedRoute: number | null;
  onSelectRoute: (index: number) => void;
}) {
  const { routes, module, theme, selectedCity, selectedRoute, onSelectRoute } = params;
  const isTravel = module === 'travel';
  const showRoutes = isTravel || module === 'overview' || selectedRoute !== null;

  if (!showRoutes) return [];

  const p = PALETTES[theme];
  const maxBookings = Math.max(1, ...routes.map((r) => r.bookings));

  return [
    new ArcLayer<RouteSnapshot>({
      id: 'flight-corridors',
      data: routes,
      pickable: true,
      greatCircle: true,
      widthUnits: 'pixels',
      getSourcePosition: (d) => [d.originLon, d.originLat],
      getTargetPosition: (d) => [d.destLon, d.destLat],
      getWidth: (d) => {
        const base = 1.6 + (d.bookings / maxBookings) * 4.2;
        if (selectedRoute !== null) return d.index === selectedRoute ? base * 1.45 : 1.2;
        return isTravel ? base : base * 0.65;
      },
      getSourceColor: (d): [number, number, number, number] => {
        const isSelected = selectedRoute === d.index;
        const matchesCity = selectedCity && (d.origin === selectedCity || d.destination === selectedCity);
        if (selectedRoute !== null && !isSelected) {
          return [p.rgbIvory3[0], p.rgbIvory3[1], p.rgbIvory3[2], 45];
        }
        if (selectedCity && !matchesCity) {
          return [p.rgbIvory3[0], p.rgbIvory3[1], p.rgbIvory3[2], 40];
        }
        const alpha = isTravel || isSelected ? 225 : 85;
        const rgb = d.kind === 'international' ? p.rgbSunriseA : p.rgbSky;
        return [rgb[0], rgb[1], rgb[2], alpha];
      },
      getTargetColor: (d): [number, number, number, number] => {
        const isSelected = selectedRoute === d.index;
        const matchesCity = selectedCity && (d.origin === selectedCity || d.destination === selectedCity);
        if (selectedRoute !== null && !isSelected) {
          return [p.rgbIvory3[0], p.rgbIvory3[1], p.rgbIvory3[2], 45];
        }
        if (selectedCity && !matchesCity) {
          return [p.rgbIvory3[0], p.rgbIvory3[1], p.rgbIvory3[2], 40];
        }
        const alpha = isTravel || isSelected ? 235 : 85;
        const rgb = d.kind === 'international' ? p.rgbSunriseB : p.rgbVioletHi;
        return [rgb[0], rgb[1], rgb[2], alpha];
      },
      getHeight: (d) => (d.kind === 'international' ? 0.55 : 0.35),
      transitions: {
        getWidth: 450,
        getSourceColor: 450,
        getTargetColor: 450,
      },
      onClick: (info) => {
        if (info.object) onSelectRoute(info.object.index);
      },
      updateTriggers: {
        getWidth: [routes, module, selectedRoute],
        getSourceColor: [module, theme, selectedCity, selectedRoute],
        getTargetColor: [module, theme, selectedCity, selectedRoute],
      },
    }),
  ];
}
