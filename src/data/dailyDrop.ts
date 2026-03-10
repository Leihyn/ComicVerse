/**
 * Daily Moment Drop — one panel per day becomes a limited Gold moment.
 * Uses date-based seed so all users see the same daily panel.
 */
import { demoComics } from './comics';

// All moment panel IDs across all comics
function getAllMomentPanelIds(): string[] {
  const ids: string[] = [];
  for (const comic of demoComics) {
    for (const ep of comic.episodes) {
      for (const panel of ep.panels) {
        if (panel.isMoment) {
          ids.push(panel.id);
        }
      }
    }
  }
  return ids;
}

// Simple hash from date string to get a deterministic index
function dateHash(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = ((hash << 5) - hash + dateStr.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export function getDailyDropPanelId(): string {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const allMoments = getAllMomentPanelIds();
  const index = dateHash(today) % allMoments.length;
  return allMoments[index];
}

export function getDailyDropInfo() {
  const panelId = getDailyDropPanelId();
  const now = new Date();
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);
  const msRemaining = endOfDay.getTime() - now.getTime();

  // Find which comic/episode this panel belongs to
  let comicTitle = '';
  let episodeTitle = '';
  for (const comic of demoComics) {
    for (const ep of comic.episodes) {
      for (const panel of ep.panels) {
        if (panel.id === panelId) {
          comicTitle = comic.title;
          episodeTitle = ep.title;
        }
      }
    }
  }

  return {
    panelId,
    comicTitle,
    episodeTitle,
    msRemaining,
    maxEditions: 25, // Daily drops are extra limited
    claimed: Math.floor(dateHash(panelId) % 18) + 3, // Seeded fake claim count
  };
}

export function formatTimeRemaining(ms: number): string {
  const hours = Math.floor(ms / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);
  return `${hours}h ${mins}m`;
}
