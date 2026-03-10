/**
 * Simulated activity feed for the Browse screen ticker.
 * Creates the illusion of a living platform.
 */

const names = ['Alex', 'Sarah', 'Marcus', 'Priya', 'Chen', 'Luna', 'Kai', 'Nia', 'Dex', 'Zara'];
const comics = ['Glass Wallet', 'DeFi Unlocked', 'Graveyard Chronicles'];

export interface ActivityItem {
  id: string;
  text: string;
}

export const activityFeed: ActivityItem[] = [
  { id: '1', text: 'Alex collected \u2605 Gold Panel 7 \u00b7 Glass Wallet' },
  { id: '2', text: 'Sarah tipped 5 SKR to Leihyn' },
  { id: '3', text: '12 new collectors today' },
  { id: '4', text: 'Marcus collected \u25c6 Silver Panel 3 \u00b7 DeFi Unlocked' },
  { id: '5', text: 'Priya unlocked Fast Pass \u00b7 Ep 5' },
  { id: '6', text: 'Chen collected \u2605 Gold Panel 10 \u00b7 Graveyard Chronicles' },
  { id: '7', text: 'Luna tipped 10 SKR to Leihyn' },
  { id: '8', text: '342 moments collected this week' },
  { id: '9', text: 'Kai earned a 7-day streak \ud83d\udd25' },
  { id: '10', text: 'Nia collected \u25cf Bronze Panel 5 \u00b7 Glass Wallet' },
  { id: '11', text: 'Dex upgraded Bronze \u2192 Silver \u00b7 Panel 3' },
  { id: '12', text: 'Zara completed DeFi Unlocked series' },
];
