/**
 * Seeded community data for social proof.
 * In production, this would come from an API/indexer.
 */

// Per-panel collector counts (keyed by panel id)
const panelCollectors: Record<string, number> = {
  // Glass Wallet
  'gw-ep1-panel-2': 203,
  'gw-ep1-panel-5': 147,
  'gw-ep1-panel-8': 89,
  'gw-ep1-panel-11': 312, // Most collected in series

  // DeFi Unlocked
  'du-ep1-panel-1': 178,
  'du-ep1-panel-4': 95,
  'du-ep2-panel-2': 134,
  'du-ep2-panel-5': 67,
  'du-ep3-panel-1': 88,
  'du-ep3-panel-3': 201, // Most collected in series
  'du-ep3-panel-5': 56,
  'du-ep4-panel-2': 42,
  'du-ep4-panel-4': 71,
  'du-ep5-panel-0': 38,
  'du-ep5-panel-3': 29,
  'du-ep5-panel-5': 44,

  // Graveyard Chronicles
  'gc-ep1-panel-0': 267,
  'gc-ep1-panel-3': 156,
  'gc-ep1-panel-6': 189,
  'gc-ep1-panel-8': 98,
  'gc-ep1-panel-10': 341, // Most collected in series
};

export function getCollectorCount(panelId: string): number {
  return panelCollectors[panelId] || 0;
}

export function getMostCollectedPanel(episodePrefix: string): string | null {
  let maxCount = 0;
  let maxId: string | null = null;
  for (const [id, count] of Object.entries(panelCollectors)) {
    if (id.startsWith(episodePrefix) && count > maxCount) {
      maxCount = count;
      maxId = id;
    }
  }
  return maxId;
}

// Weekly reader counts per comic (simulated)
export const weeklyReaders: Record<string, number> = {
  'glass-wallet': 47,
  'defi-unlocked': 89,
  'graveyard-chronicles': 56,
};

// Total moments collected today across platform
export const todayMomentsCollected = 342;
