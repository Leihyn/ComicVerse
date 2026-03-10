/**
 * Seeded leaderboard data. In production, this would be indexed from on-chain data.
 */

export interface LeaderboardEntry {
  rank: number;
  name: string;
  address: string;
  level: string;
  levelColor: string;
  moments: number;
  streak: number;
  skrEarned: number;
  isCurrentUser?: boolean;
}

// Seeded readers with realistic Solana addresses
const seededReaders: Omit<LeaderboardEntry, 'rank'>[] = [
  { name: 'sol_maximalist', address: '8xK9...4fT2', level: 'Legend', levelColor: '#FACC15', moments: 19, streak: 34, skrEarned: 127.5 },
  { name: 'defi_degen_42', address: '3mQ7...9bR1', level: 'Superfan', levelColor: '#FB923C', moments: 16, streak: 21, skrEarned: 98.0 },
  { name: 'nft_whale', address: 'Bx5L...7wN3', level: 'Superfan', levelColor: '#FB923C', moments: 14, streak: 18, skrEarned: 84.5 },
  { name: 'comic_collector', address: '9pR4...2kM8', level: 'Devoted Reader', levelColor: '#A78BFA', moments: 12, streak: 15, skrEarned: 71.0 },
  { name: 'panel_hunter', address: 'Fy8J...5tQ6', level: 'Devoted Reader', levelColor: '#A78BFA', moments: 11, streak: 12, skrEarned: 63.5 },
  { name: 'graveyard_fan', address: 'Kw2N...8mL4', level: 'Collector', levelColor: '#34D399', moments: 9, streak: 10, skrEarned: 52.0 },
  { name: 'hedera_bridge', address: '4jT6...1nX9', level: 'Collector', levelColor: '#34D399', moments: 8, streak: 8, skrEarned: 41.5 },
  { name: 'privacy_chad', address: 'Lm7R...3fW5', level: 'Collector', levelColor: '#34D399', moments: 7, streak: 7, skrEarned: 35.0 },
  { name: 'based_reader', address: 'Qn3K...6hP2', level: 'Page Turner', levelColor: '#94A3B8', moments: 5, streak: 5, skrEarned: 22.5 },
  { name: 'anon_seeker', address: 'Wx9M...4rJ7', level: 'Page Turner', levelColor: '#94A3B8', moments: 4, streak: 3, skrEarned: 15.0 },
  { name: 'new_reader_01', address: 'Hs6D...8vB1', level: 'New Reader', levelColor: '#475569', moments: 2, streak: 2, skrEarned: 7.0 },
  { name: 'just_joined', address: 'Tn4F...2cK9', level: 'New Reader', levelColor: '#475569', moments: 1, streak: 1, skrEarned: 3.5 },
];

export function getLeaderboard(currentUserMoments: number, currentUserStreak: number, currentUserSKR: number, currentUserAddress: string | null): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = seededReaders.map((r, i) => ({
    ...r,
    rank: i + 1,
  }));

  // Insert current user if connected
  if (currentUserAddress) {
    const userEntry: LeaderboardEntry = {
      rank: 0,
      name: 'You',
      address: currentUserAddress,
      level: getLevel(currentUserMoments, currentUserStreak, currentUserSKR),
      levelColor: getLevelColor(currentUserMoments, currentUserStreak, currentUserSKR),
      moments: currentUserMoments,
      streak: currentUserStreak,
      skrEarned: currentUserSKR,
      isCurrentUser: true,
    };

    // Find insertion point based on moments
    let insertIdx = entries.findIndex(e => e.moments <= currentUserMoments);
    if (insertIdx === -1) insertIdx = entries.length;
    entries.splice(insertIdx, 0, userEntry);

    // Recalculate ranks
    entries.forEach((e, i) => e.rank = i + 1);
  }

  return entries;
}

function getLevel(moments: number, streak: number, skr: number): string {
  const xp = moments * 20 + streak * 10 + skr * 5;
  if (xp >= 1000) return 'Legend';
  if (xp >= 600) return 'Superfan';
  if (xp >= 350) return 'Devoted Reader';
  if (xp >= 150) return 'Collector';
  if (xp >= 50) return 'Page Turner';
  return 'New Reader';
}

function getLevelColor(moments: number, streak: number, skr: number): string {
  const level = getLevel(moments, streak, skr);
  const colors: Record<string, string> = {
    'Legend': '#FACC15',
    'Superfan': '#FB923C',
    'Devoted Reader': '#A78BFA',
    'Collector': '#34D399',
    'Page Turner': '#94A3B8',
    'New Reader': '#475569',
  };
  return colors[level] || '#475569';
}
