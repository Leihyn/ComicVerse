import { Comic, Panel, ImageSource } from '../types';
import { glassWallet, defiUnlocked, graveyardChronicles } from './images';

// Build panels from image arrays, marking specific indices as collectible moments
function buildPanels(
  images: ImageSource[],
  prefix: string,
  momentIndices: number[],
): Panel[] {
  return images.map((img, i) => ({
    id: `${prefix}-panel-${i}`,
    imageSource: img,
    isMoment: momentIndices.includes(i),
    momentTier: momentIndices.includes(i) ? ('gold' as const) : undefined,
    momentsCollected: momentIndices.includes(i) ? Math.floor(Math.random() * 30) + 5 : undefined,
    momentThresholds: momentIndices.includes(i) ? { gold: 50, silver: 500 } : undefined,
  }));
}

export const demoComics: Comic[] = [
  // --- Glass Wallet: Privacy Chronicles ---
  {
    id: 'glass-wallet',
    title: 'The Glass Wallet',
    creator: 'Leihyn',
    coverImage: glassWallet.cover,
    description:
      'Every transaction on public blockchains is visible. MEV bots sandwich your trades, scammers target your wallet, anyone can surveil your financial life. This is the story of Alex, who learned that privacy isn\'t hiding — it\'s choosing.',
    genre: 'Privacy / Thriller',
    totalReaders: 2847,
    panelMomentCount: 4,
    episodes: [
      {
        id: 'gw-ep1',
        comicId: 'glass-wallet',
        number: 1,
        title: 'Privacy Chronicles',
        panels: buildPanels(glassWallet.pages, 'gw-ep1', [2, 5, 8, 11]),
        releasedAt: Date.now() - 86400000 * 14,
        readCount: 2847,
      },
    ],
  },

  // --- DeFi Unlocked (5 issues) ---
  {
    id: 'defi-unlocked',
    title: 'DeFi Unlocked',
    creator: 'Leihyn',
    coverImage: defiUnlocked.book1.cover,
    description:
      'Complex DeFi concepts, explained through story. From liquidity pools to veTokenomics, from protocol research to the inevitable future of decentralized finance. A 5-issue series that makes DeFi click.',
    genre: 'Educational',
    totalReaders: 4312,
    panelMomentCount: 12,
    episodes: [
      {
        id: 'du-ep1',
        comicId: 'defi-unlocked',
        number: 1,
        title: 'The Pool',
        panels: buildPanels(defiUnlocked.book1.pages, 'du-ep1', [1, 4]),
        releasedAt: Date.now() - 86400000 * 30,
        readCount: 3891,
      },
      {
        id: 'du-ep2',
        comicId: 'defi-unlocked',
        number: 2,
        title: 'The Lock',
        panels: buildPanels(defiUnlocked.book2.pages, 'du-ep2', [2, 5]),
        releasedAt: Date.now() - 86400000 * 23,
        readCount: 2756,
      },
      {
        id: 'du-ep3',
        comicId: 'defi-unlocked',
        number: 3,
        title: 'The Method',
        panels: buildPanels(defiUnlocked.book3.pages, 'du-ep3', [1, 3, 5]),
        releasedAt: Date.now() - 86400000 * 16,
        readCount: 2134,
      },
      {
        id: 'du-ep4',
        comicId: 'defi-unlocked',
        number: 4,
        title: 'The Arena',
        panels: buildPanels(defiUnlocked.book4.pages, 'du-ep4', [2, 4]),
        releasedAt: Date.now() - 86400000 * 9,
        readCount: 1567,
      },
      {
        id: 'du-ep5',
        comicId: 'defi-unlocked',
        number: 5,
        title: 'The Future',
        panels: buildPanels(defiUnlocked.book5.pages, 'du-ep5', [0, 3, 5]),
        releasedAt: Date.now() - 86400000 * 2,
        readCount: 892,
      },
    ],
  },

  // --- Graveyard Chronicles: The Last Stand ---
  {
    id: 'graveyard-chronicles',
    title: 'Graveyard Chronicles',
    creator: 'Leihyn',
    coverImage: graveyardChronicles.cover,
    description:
      'The bear market hits Solana like a plague. Crypto Twitter declares every protocol dead. But twelve protocols never stopped building. When THE BEAR descends to bury what remains, they refuse to go quietly. This isn\'t a resurrection story — it\'s a resistance story.',
    genre: 'Action / Solana',
    totalReaders: 1893,
    panelMomentCount: 5,
    episodes: [
      {
        id: 'gc-ep1',
        comicId: 'graveyard-chronicles',
        number: 1,
        title: 'The Last Stand',
        panels: buildPanels(graveyardChronicles.pages, 'gc-ep1', [0, 3, 6, 8, 10]),
        releasedAt: Date.now() - 86400000 * 1,
        readCount: 1893,
      },
    ],
  },
];
