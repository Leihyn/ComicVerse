import { Achievement, PanelMoment } from '../types';

export const ACHIEVEMENT_DEFS: Omit<Achievement, 'earned' | 'earnedAt'>[] = [
  {
    id: 'first-gold',
    name: 'First Gold',
    description: 'Collect your first Gold moment',
    icon: '\u2605',
  },
  {
    id: 'collector-5',
    name: 'Collector',
    description: 'Collect 5 total moments',
    icon: '\u25c6',
  },
  {
    id: 'series-reader',
    name: 'Series Reader',
    description: 'Read 3 different comics',
    icon: '\ud83d\udcd6',
  },
  {
    id: 'generous-tipper',
    name: 'Generous Tipper',
    description: 'Tip 10+ SKR total',
    icon: '\u2665',
  },
  {
    id: 'streak-7',
    name: '7-Day Streak',
    description: 'Maintain a 7-day reading streak',
    icon: '\ud83d\udd25',
  },
  {
    id: 'completionist',
    name: 'Completionist',
    description: 'Collect all moments in one series',
    icon: '\ud83c\udfc6',
  },
];

interface CheckParams {
  moments: PanelMoment[];
  readEpisodes: Set<string>;
  totalTipped: number;
  streakDays: number;
  comicMomentCounts: Record<string, { total: number; collected: number }>;
}

export function checkAchievements(
  current: Achievement[],
  params: CheckParams,
): Achievement[] {
  const updated = current.map(a => ({ ...a }));

  const check = (id: string, condition: boolean) => {
    const a = updated.find(x => x.id === id);
    if (a && !a.earned && condition) {
      a.earned = true;
      a.earnedAt = Date.now();
    }
  };

  check('first-gold', params.moments.some(m => m.tier === 'gold'));
  check('collector-5', params.moments.length >= 5);

  // Count unique comics read
  const comicsRead = new Set<string>();
  params.readEpisodes.forEach(epId => {
    // Episode IDs are like 'gw-ep1', 'du-ep2' — prefix before last dash+number is comic
    const parts = epId.split('-');
    if (parts.length >= 2) comicsRead.add(parts[0]);
  });
  check('series-reader', comicsRead.size >= 3);

  check('generous-tipper', params.totalTipped >= 10_000_000); // 10 SKR in base units
  check('streak-7', params.streakDays >= 7);

  // Check if any comic has all moments collected
  const anyComplete = Object.values(params.comicMomentCounts).some(
    c => c.total > 0 && c.collected >= c.total,
  );
  check('completionist', anyComplete);

  return updated;
}

export function initAchievements(): Achievement[] {
  return ACHIEVEMENT_DEFS.map(def => ({
    ...def,
    earned: false,
  }));
}
