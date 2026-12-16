import { ChapterId } from './data';

export type ExecutiveTabId = 'overview' | 'acquisition' | 'travel' | 'risk' | 'strategy';
export type LayoutMode = 'split' | 'focus-data' | 'stage-only';
export type CameraViewMode = 'auto' | 'top-down' | 'orbit';

export interface ExecutiveTab {
  id: ExecutiveTabId;
  num: string;
  label: string;
  chapters: ChapterId[];
  defaultChapter: ChapterId;
}

export const EXECUTIVE_TABS: ExecutiveTab[] = [
  {
    id: 'overview',
    num: '01',
    label: 'Overview',
    chapters: [0],
    defaultChapter: 0,
  },
  {
    id: 'acquisition',
    num: '02',
    label: 'Acquire & Spend',
    chapters: [1, 2],
    defaultChapter: 1,
  },
  {
    id: 'travel',
    num: '03',
    label: 'Travel & Margins',
    chapters: [3, 4],
    defaultChapter: 3,
  },
  {
    id: 'risk',
    num: '04',
    label: 'Risk & Retain',
    chapters: [6, 7],
    defaultChapter: 6,
  },
  {
    id: 'strategy',
    num: '05',
    label: 'Reward Lab & Capital',
    chapters: [5, 8],
    defaultChapter: 5,
  },
];

export const CHAPTER_STEP_ORDER: ChapterId[] = [0, 1, 2, 3, 4, 6, 7, 5, 8];

export function getTabForChapter(ch: ChapterId): ExecutiveTabId {
  for (const tab of EXECUTIVE_TABS) {
    if (tab.chapters.includes(ch)) return tab.id;
  }
  return 'overview';
}
