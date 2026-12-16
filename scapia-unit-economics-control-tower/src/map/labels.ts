import { CollisionFilterExtension, type CollisionFilterExtensionProps } from '@deck.gl/extensions';
import { ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import { AIRPORT_CODES, CitySnapshot, RouteSnapshot, formatIN } from '../data';
import { ModuleId } from '../store';
import { PALETTES, ThemeMode } from '../theme';

interface LabelItem {
  name: string;
  text: string;
  position: [number, number, number];
  priority: number;
  size: number;
  color: [number, number, number, number];
}

interface AirportPin {
  destination: string;
  routeIndex: number;
  label: string;
  position: [number, number];
  bookings: number;
  kind: 'international' | 'domestic';
}

export function buildLabelAndAirportLayers(params: {
  cities: CitySnapshot[];
  routes: RouteSnapshot[];
  module: ModuleId;
  theme: ThemeMode;
  selectedCity: string | null;
  comparedCity: string | null;
  selectedRoute: number | null;
  onSelectCity: (city: string, isCompare: boolean) => void;
  onSelectRoute: (routeIdx: number) => void;
}) {
  const {
    cities,
    routes,
    module,
    theme,
    selectedCity,
    comparedCity,
    selectedRoute,
    onSelectCity,
    onSelectRoute,
  } = params;

  const p = PALETTES[theme];
  const haloColor: [number, number, number, number] =
    theme === 'night' ? [5, 7, 26, 225] : [251, 248, 242, 235];

  const priorityFor = (c: CitySnapshot) => {
    if (c.name === selectedCity || c.name === comparedCity) return 10000;
    switch (module) {
      case 'acquire':
        return c.newCards;
      case 'spend':
        return c.spendCr * 100;
      case 'risk':
        return c.dpd30Pct * 1000;
      case 'retain':
        return c.agedShare * 1000;
      default:
        return c.activeCards;
    }
  };

  const cityLabels: LabelItem[] = cities.map((c) => {
    const isSel = c.name === selectedCity || c.name === comparedCity;
    const rgb = isSel ? p.rgbVioletHi : p.rgbIvory;
    return {
      name: c.name,
      text: c.name,
      position: [c.lon, c.lat, 0],
      priority: priorityFor(c),
      size: isSel ? 13 : 12,
      color: [rgb[0], rgb[1], rgb[2], isSel ? 255 : 238],
    };
  });

  // Aggregate bookings by destination for airport markers
  const destMap = new Map<string, AirportPin>();
  for (const r of routes) {
    if (r.kind !== 'international' && module !== 'travel') continue;
    const prev = destMap.get(r.destination);
    if (prev) {
      prev.bookings += r.bookings;
    } else {
      const code = AIRPORT_CODES[r.destination] ?? '';
      destMap.set(r.destination, {
        destination: r.destination,
        routeIndex: r.index,
        label: code ? `${code} · ${r.destination.replace(' (Denpasar)', '').replace(' (Malé)', '')}` : r.destination,
        position: [r.destLon, r.destLat],
        bookings: r.bookings,
        kind: r.kind,
      });
    }
  }
  const airports = Array.from(destMap.values());
  const showAirports = module === 'travel' || module === 'overview' || selectedRoute !== null;

  return [
    ...(showAirports
      ? [
          new ScatterplotLayer<AirportPin>({
            id: 'airport-pins',
            data: airports,
            pickable: true,
            radiusUnits: 'pixels',
            stroked: true,
            filled: true,
            getPosition: (d) => d.position,
            getRadius: 5.5,
            getLineWidth: 1.8,
            getFillColor: (d) =>
              d.kind === 'international' ? [...p.rgbSunriseA, 220] : [...p.rgbSky, 220],
            getLineColor: [...p.rgbIvory, 240],
            onClick: (info) => {
              if (info.object) onSelectRoute(info.object.routeIndex);
            },
          }),
          new TextLayer<AirportPin>({
            id: 'airport-labels',
            data: airports,
            pickable: true,
            getPosition: (d) => d.position,
            getText: (d) => `${d.label} (${formatIN(d.bookings)})`,
            getSize: 12,
            getColor: [...p.rgbIvory, 235],
            getPixelOffset: [0, -14],
            fontFamily: 'Inter, sans-serif',
            fontWeight: 600,
            outlineWidth: 3,
            outlineColor: haloColor,
            fontSettings: { sdf: true },
            onClick: (info) => {
              if (info.object) onSelectRoute(info.object.routeIndex);
            },
          }),
        ]
      : []),

    new TextLayer<LabelItem, CollisionFilterExtensionProps<LabelItem>>({
      id: 'city-collision-labels',
      data: cityLabels,
      pickable: true,
      getPosition: (d) => d.position,
      getText: (d) => d.text,
      getSize: (d) => d.size,
      getColor: (d) => d.color,
      getPixelOffset: [0, -14],
      fontFamily: 'Inter, sans-serif',
      fontWeight: 600,
      outlineWidth: 3.5,
      outlineColor: haloColor,
      fontSettings: { sdf: true },
      extensions: [new CollisionFilterExtension()],
      collisionGroup: 'city-labels',
      getCollisionPriority: (d) => d.priority,
      collisionTestProps: { sizeScale: 1.25 },
      onClick: (info, event) => {
        if (info.object) {
          onSelectCity(info.object.name, Boolean(event.srcEvent?.shiftKey));
        }
      },
      updateTriggers: {
        getColor: [theme, selectedCity, comparedCity],
        getSize: [selectedCity, comparedCity],
        getCollisionPriority: [module, selectedCity, comparedCity],
        outlineColor: [theme],
      },
    }),
  ];
}
