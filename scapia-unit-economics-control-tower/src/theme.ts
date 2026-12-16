export const THEME = {
  bg: '#F8FAFC',
  surface: '#F1F5F9',
  surface2: '#E2E8F0',
  line: '#E2E8F0',
  ink: '#0F172A',
  ink2: '#475569',
  ink3: '#64748B',
  brand600: '#4F46E5',
  brand500: '#6366F1',
  brand300: '#A5B4FC',
  brand100: '#E0E7FF',
  brand50: '#EEF2FF',
  good: '#0D9488',
  goodInk: '#0F766E',
  warn: '#D97706',
  warnInk: '#B45309',
  bad: '#DC2626',
  badInk: '#B91C1C',
  travel: '#0284C7',
  travelInk: '#0369A1',
  // Cartographic & 3D stage palette
  landTop: '#E7E0D2',
  landSide: '#B5AA96',
  landCoast: '#8E836E',
  neighborLand: '#162438',
  neighborCoast: '#273D5C',
  ocean: '#0C1829',
  oceanMid: '#132640',
  oceanShelf: '#1C3657',
  oceanContour: '#29486E',
  skyZenith: '#070E1A',
  skyHorizon: '#13243B',
} as const;

// Color scale helpers
export function lerpColorHex(hexA: string, hexB: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const rr = Math.round(ar + (br - ar) * clamped);
  const rg = Math.round(ag + (bg - ag) * clamped);
  const rb = Math.round(ab + (bb - ab) * clamped);
  return `#${((1 << 24) + (rr << 16) + (rg << 8) + rb).toString(16).slice(1)}`;
}

// Margin-based color ramp: terracotta/crimson -> warm copper/amber -> slate-indigo -> emerald/teal
export function marginToColor(inr: number): string {
  if (inr <= 95) return lerpColorHex('#DC2626', '#D97706', Math.max(0, (inr - 65) / 30));
  if (inr <= 125) return lerpColorHex('#D97706', '#6366F1', (inr - 95) / 30);
  if (inr <= 155) return lerpColorHex('#6366F1', '#10B981', (inr - 125) / 30);
  return '#10B981';
}

// Risk-based color ramp: cool steel-indigo (low DPD) -> warm copper -> terracotta crimson (high DPD)
export function riskToColor(dpdPct: number): string {
  if (dpdPct <= 2.3) return lerpColorHex('#94A3B8', '#D97706', Math.max(0, (dpdPct - 1.5) / 0.8));
  return lerpColorHex('#D97706', '#DC2626', Math.min(1, (dpdPct - 2.3) / 2.2));
}

// Sequential single-hue indigo-slate scale for retention heatmaps & density
export function sequentialLavender(t: number): string {
  const stops = ['#F1F5F9', '#E0E7FF', '#C7D2FE', '#818CF8', '#4F46E5', '#3730A3'];
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  return lerpColorHex(stops[idx], stops[idx + 1], scaled - idx);
}
