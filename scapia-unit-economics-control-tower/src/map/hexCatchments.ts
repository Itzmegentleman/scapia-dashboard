import { H3HexagonLayer } from '@deck.gl/geo-layers';
import { ScatterplotLayer } from '@deck.gl/layers';
import { gridDisk, latLngToCell } from 'h3-js';
import { CitySnapshot, PartnerNetworkMix, WhatIfResult } from '../data';
import { ModuleId } from '../store';
import { PALETTES, ThemeMode, lerpRgb } from '../theme';

export interface HexDatum {
  hex: string;
  cityName: string;
  tier: 1 | 2 | 3;
  elevation: number;
  color: [number, number, number, number];
  isGhost?: boolean;
}

export interface BeaconDatum {
  cityName: string;
  position: [number, number];
  radius: number;
  color: [number, number, number, number];
}

// Deterministic seeded hash from H3 index string (never Math.random)
function hashHex(hex: string): number {
  let h = 2166136261;
  for (let i = 0; i < hex.length; i++) {
    h ^= hex.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

// Approximate hex distance from center ring via gridDisk rings
const cityDiskCache = new Map<string, { hex: string; ring: number; jitter: number }[]>();

function getCityDisk(cityName: string, lat: number, lon: number, rings: number) {
  const key = `${cityName}-${rings}`;
  const cached = cityDiskCache.get(key);
  if (cached) return cached;

  const center = latLngToCell(lat, lon, 5);
  const items: { hex: string; ring: number; jitter: number }[] = [];
  const seen = new Set<string>();

  for (let r = 0; r <= rings; r++) {
    const disk = gridDisk(center, r);
    for (const h of disk) {
      if (seen.has(h)) continue;
      seen.add(h);
      items.push({ hex: h, ring: r, jitter: hashHex(h) });
    }
  }
  cityDiskCache.set(key, items);
  return items;
}

function getContributionColor(inr: number, mode: ThemeMode): [number, number, number] {
  const p = PALETTES[mode];
  if (inr < 60) return p.rgbCoral;
  if (inr < 110) return lerpRgb(p.rgbCoral, p.rgbAmber, (inr - 60) / 50);
  if (inr <= 160) return lerpRgb(p.rgbAmber, p.rgbViolet, (inr - 110) / 50);
  return p.rgbMint;
}

export function buildHexCatchmentLayers(params: {
  cities: CitySnapshot[];
  module: ModuleId;
  theme: ThemeMode;
  selectedCity: string | null;
  comparedCity: string | null;
  whatIf: WhatIfResult;
  defaultWhatIf: WhatIfResult;
  partnerMix: PartnerNetworkMix;
  pulsePhase: number; // 0..1 for 2.4s beacon & risk pulse
  onSelectCity: (city: string, isCompare: boolean) => void;
  onDoubleClickCity: (city: string) => void;
}) {
  const {
    cities,
    module,
    theme,
    selectedCity,
    comparedCity,
    whatIf,
    defaultWhatIf,
    partnerMix,
    pulsePhase,
    onSelectCity,
    onDoubleClickCity,
  } = params;

  const p = PALETTES[theme];
  const hexes: HexDatum[] = [];
  const ghostHexes: HexDatum[] = [];
  const beacons: BeaconDatum[] = [];
  const hotspots: BeaconDatum[] = [];

  const maxActive = Math.max(1, ...cities.map((c) => c.activeCards));
  const maxNew = Math.max(1, ...cities.map((c) => c.newCards));
  const maxSpend = Math.max(1, ...cities.map((c) => c.spendCr));
  const worst5 = new Set([...cities].sort((a, b) => b.dpd30Pct - a.dpd30Pct).slice(0, 5).map((c) => c.name));

  const contribRatio =
    defaultWhatIf.contribution !== 0 ? whatIf.contribution / defaultWhatIf.contribution : 1;
  const spendRatio = defaultWhatIf.spend !== 0 ? whatIf.spend / defaultWhatIf.spend : 1;
  const valueDelta = whatIf.valueCreated12mCr - defaultWhatIf.valueCreated12mCr;

  const heightScale = module === 'travel' ? 0.4 : 1.0;

  for (const city of cities) {
    const rings = Math.max(1, Math.min(4, 1 + Math.floor(Math.log10(Math.max(1000, city.activeCards) / 1000))));
    const sigma = rings / 1.8;
    const disk = getCityDisk(city.name, city.lat, city.lon, rings);

    const isFocused =
      !selectedCity || selectedCity === city.name || comparedCity === city.name;
    const alpha = isFocused ? 232 : 82;

    // Base metric height (meters when elevationScale = 1)
    let cityValNorm = Math.sqrt(city.activeCards / maxActive);
    let baseRgb: [number, number, number] = p.rgbViolet;

    if (module === 'overview') {
      cityValNorm = Math.sqrt(city.activeCards / maxActive);
      baseRgb =
        city.tier === 1
          ? p.rgbViolet
          : city.tier === 2
            ? p.rgbVioletMid
            : p.rgbVioletLight;
    } else if (module === 'acquire') {
      cityValNorm = Math.sqrt(city.newCards / maxNew);
      baseRgb = lerpRgb(p.rgbViolet, p.rgbMint, Math.min(1, city.growth6mPct / 220));
    } else if (module === 'spend') {
      cityValNorm = Math.sqrt(city.spendCr / maxSpend);
      const spaNorm = Math.min(1, Math.max(0, (city.spendPerActiveInr - 12000) / 7000));
      baseRgb = lerpRgb(p.rgbIvory3, p.rgbVioletHi, spaNorm);
    } else if (module === 'travel') {
      cityValNorm = Math.sqrt(city.activeCards / maxActive) * heightScale;
      baseRgb = p.rgbViolet;
    } else if (module === 'earn') {
      cityValNorm = Math.sqrt(city.activeCards / maxActive);
      baseRgb = getContributionColor(city.contributionInr, theme);
    } else if (module === 'reward') {
      cityValNorm = Math.sqrt(city.activeCards / maxActive);
      if (Math.abs(valueDelta) < 0.8) baseRgb = p.rgbViolet;
      else baseRgb = valueDelta > 0 ? p.rgbMint : p.rgbCoral;
    } else if (module === 'risk') {
      cityValNorm = Math.sqrt(city.activeCards / maxActive);
      const dNorm = Math.min(1, Math.max(0, (city.dpd30Pct - 1.7) / 2.6));
      baseRgb = lerpRgb(p.rgbAmber, p.rgbCoral, dNorm);
      if (worst5.has(city.name)) {
        const pulse = 0.75 + 0.25 * Math.sin(pulsePhase * Math.PI * 2);
        hotspots.push({
          cityName: city.name,
          position: [city.lon, city.lat],
          radius: 46000 + dNorm * 28000 * pulse,
          color: [p.rgbCoral[0], p.rgbCoral[1], p.rgbCoral[2], Math.round(115 * pulse)],
        });
      }
    } else if (module === 'retain') {
      cityValNorm = Math.min(1, Math.max(0.18, (city.agedShare - 0.25) / 0.55));
      baseRgb = lerpRgb(p.rgbIvory3, p.rgbVioletHi, cityValNorm);
    } else if (module === 'fund') {
      cityValNorm = Math.sqrt(city.activeCards / maxActive);
      baseRgb = p.rgbViolet;
    }

    const baseElevation = 36000 + cityValNorm * 290000;

    for (const item of disk) {
      const falloff = Math.exp(-(item.ring * item.ring) / (2 * sigma * sigma));
      const elev = Math.max(9000, baseElevation * falloff * (0.86 + item.jitter * 0.28));

      let cellRgb = baseRgb;
      if (module === 'fund') {
        // Partition hex rings across Federal Bank, BOBCARD, Axis Bank shares
        const pRand = item.jitter;
        if (pRand < partnerMix.federal_bank) cellRgb = p.rgbViolet;
        else if (pRand < partnerMix.federal_bank + partnerMix.bobcard) cellRgb = p.rgbVioletHi;
        else cellRgb = p.rgbSky;
      } else if (module === 'risk' && worst5.has(city.name) && item.ring === 0) {
        cellRgb = p.rgbCoral;
      }

      hexes.push({
        hex: item.hex,
        cityName: city.name,
        tier: city.tier,
        elevation: elev,
        color: [cellRgb[0], cellRgb[1], cellRgb[2], alpha],
      });

      if (module === 'reward' && item.ring === 0) {
        const projElev = Math.max(12000, elev * (0.45 + 0.55 * spendRatio) * (0.7 + 0.3 * contribRatio));
        const gRgb = valueDelta >= 0 ? p.rgbMint : p.rgbCoral;
        ghostHexes.push({
          hex: item.hex,
          cityName: city.name,
          tier: city.tier,
          elevation: projElev,
          color: [gRgb[0], gRgb[1], gRgb[2], 145],
          isGhost: true,
        });
      }
    }
  }

  const isFocusedFn = (c: CitySnapshot) =>
    !selectedCity || selectedCity === c.name || comparedCity === c.name;

  for (const city of cities) {
    const isFocused = isFocusedFn(city);
    const beaconPulse = 0.78 + 0.28 * Math.sin(pulsePhase * Math.PI * 2 + city.lon * 0.2);
    const beaconAlpha = module === 'acquire' ? 140 : 85;
    beacons.push({
      cityName: city.name,
      position: [city.lon, city.lat],
      radius: (12000 + Math.sqrt(city.newCards / maxNew) * 32000) * beaconPulse,
      color: [
        module === 'acquire' ? p.rgbMint[0] : p.rgbVioletHi[0],
        module === 'acquire' ? p.rgbMint[1] : p.rgbVioletHi[1],
        module === 'acquire' ? p.rgbMint[2] : p.rgbVioletHi[2],
        isFocused ? beaconAlpha : 28,
      ],
    });
  }

  let lastClickTime = 0;
  let lastClickCity = '';

  const hexLayers = [
    new H3HexagonLayer<HexDatum>({
      id: 'h3-catchments',
      data: hexes,
      pickable: true,
      extruded: true,
      coverage: 0.86,
      elevationScale: 1,
      getHexagon: (d) => d.hex,
      getElevation: (d) => d.elevation,
      getFillColor: (d) => d.color,
      material: {
        ambient: theme === 'night' ? 0.55 : 0.65,
        diffuse: 0.72,
        shininess: 32,
      },
      transitions: {
        getElevation: 550,
        getFillColor: 550,
      },
      onClick: (info, event) => {
        if (!info.object) return;
        const city = info.object.cityName;
        const now = performance.now();
        const isDouble = lastClickCity === city && now - lastClickTime < 340;
        lastClickCity = city;
        lastClickTime = now;
        if (isDouble) {
          onDoubleClickCity(city);
        } else {
          onSelectCity(city, Boolean(event.srcEvent?.shiftKey));
        }
      },
      updateTriggers: {
        getElevation: [module, cities],
        getFillColor: [module, theme, selectedCity, comparedCity, whatIf.valueCreated12mCr, partnerMix],
      },
    }),

    ...(module === 'reward' && ghostHexes.length
      ? [
          new H3HexagonLayer<HexDatum>({
            id: 'h3-reward-ghost',
            data: ghostHexes,
            pickable: false,
            extruded: true,
            wireframe: true,
            coverage: 0.94,
            elevationScale: 1,
            getHexagon: (d) => d.hex,
            getElevation: (d) => d.elevation,
            getLineColor: (d) => d.color,
            getFillColor: (d) => [d.color[0], d.color[1], d.color[2], 32],
            lineWidthMinPixels: 1.5,
            transitions: {
              getElevation: 450,
            },
            updateTriggers: {
              getElevation: [whatIf.spend, whatIf.contribution],
              getLineColor: [whatIf.valueCreated12mCr, theme],
            },
          }),
        ]
      : []),
  ];

  const beaconLayers = [
    new ScatterplotLayer<BeaconDatum>({
      id: 'city-beacons',
      data: beacons,
      pickable: false,
      radiusUnits: 'meters',
      getPosition: (d) => d.position,
      getRadius: (d) => d.radius,
      getFillColor: (d) => d.color,
      updateTriggers: {
        getRadius: [pulsePhase, module],
        getFillColor: [module, theme, selectedCity, comparedCity],
      },
    }),

    ...(module === 'risk'
      ? [
          new ScatterplotLayer<BeaconDatum>({
            id: 'risk-heat-discs',
            data: hotspots,
            pickable: false,
            radiusUnits: 'meters',
            getPosition: (d) => d.position,
            getRadius: (d) => d.radius,
            getFillColor: (d) => d.color,
            updateTriggers: {
              getRadius: [pulsePhase],
              getFillColor: [pulsePhase, theme],
            },
          }),
        ]
      : []),
  ];

  return { hexLayers, beaconLayers };
}

export function buildBeaconOnlyLayers(params: {
  cities: CitySnapshot[];
  module: ModuleId;
  theme: ThemeMode;
  selectedCity: string | null;
  comparedCity: string | null;
  pulsePhase: number;
}) {
  const { cities, module, theme, selectedCity, comparedCity, pulsePhase } = params;
  const p = PALETTES[theme];
  const beacons: BeaconDatum[] = [];
  const hotspots: BeaconDatum[] = [];
  const maxNew = Math.max(1, ...cities.map((c) => c.newCards));
  const worst5 = new Set(
    [...cities].sort((a, b) => b.dpd30Pct - a.dpd30Pct).slice(0, 5).map((c) => c.name)
  );

  for (const city of cities) {
    const isFocused = !selectedCity || selectedCity === city.name || comparedCity === city.name;
    const beaconPulse = 0.78 + 0.28 * Math.sin(pulsePhase * Math.PI * 2 + city.lon * 0.2);
    const beaconAlpha = module === 'acquire' ? 140 : 85;
    beacons.push({
      cityName: city.name,
      position: [city.lon, city.lat],
      radius: (12000 + Math.sqrt(city.newCards / maxNew) * 32000) * beaconPulse,
      color: [
        module === 'acquire' ? p.rgbMint[0] : p.rgbVioletHi[0],
        module === 'acquire' ? p.rgbMint[1] : p.rgbVioletHi[1],
        module === 'acquire' ? p.rgbMint[2] : p.rgbVioletHi[2],
        isFocused ? beaconAlpha : 28,
      ],
    });
    if (module === 'risk' && worst5.has(city.name)) {
      const dNorm = Math.min(1, Math.max(0, (city.dpd30Pct - 1.7) / 2.6));
      const pulse = 0.75 + 0.25 * Math.sin(pulsePhase * Math.PI * 2);
      hotspots.push({
        cityName: city.name,
        position: [city.lon, city.lat],
        radius: 46000 + dNorm * 28000 * pulse,
        color: [p.rgbCoral[0], p.rgbCoral[1], p.rgbCoral[2], Math.round(115 * pulse)],
      });
    }
  }

  return [
    new ScatterplotLayer<BeaconDatum>({
      id: 'city-beacons',
      data: beacons,
      pickable: false,
      radiusUnits: 'meters',
      getPosition: (d) => d.position,
      getRadius: (d) => d.radius,
      getFillColor: (d) => d.color,
    }),
    ...(module === 'risk'
      ? [
          new ScatterplotLayer<BeaconDatum>({
            id: 'risk-heat-discs',
            data: hotspots,
            pickable: false,
            radiusUnits: 'meters',
            getPosition: (d) => d.position,
            getRadius: (d) => d.radius,
            getFillColor: (d) => d.color,
          }),
        ]
      : []),
  ];
}
