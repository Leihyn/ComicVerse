import React, { createContext, useContext, useState, useCallback, useRef, ReactNode } from 'react';
import { Platform } from 'react-native';
import { Connection, PublicKey, clusterApiUrl } from '@solana/web3.js';

// Mobile-only: conditionally import MWA to avoid web crash
let transact: any = async () => { throw new Error('MWA not available'); };
let Web3MobileWallet: any = {};
if (Platform.OS !== 'web') {
  try {
    const mwa = require('@solana-mobile/mobile-wallet-adapter-protocol-web3js');
    transact = mwa.transact;
    Web3MobileWallet = mwa.Web3MobileWallet;
  } catch {}
}
import { PanelMoment, ReadingStreak, Comic, Episode, SKRTransaction, Achievement } from '../types';
import { demoComics } from '../data/comics';
import { getSKRBalance, buildTipTransaction, buildFastPassTransaction, formatSKR, SKR_PRICES } from '../utils/skr';
import { initAchievements, checkAchievements } from '../utils/achievements';

const APP_IDENTITY = {
  name: 'ComicVerse',
  uri: 'https://comicverse.app',
  icon: 'favicon.ico',
};

// Mainnet for real SKR balance reads; demo mode handles spending locally
const MAINNET_ENDPOINT = clusterApiUrl('mainnet-beta');

function getStreakMultiplier(days: number): number {
  if (days >= 7) return 2.0;
  if (days >= 3) return 1.5;
  return 1.0;
}

interface AppState {
  // Wallet
  walletConnected: boolean;
  walletAddress: string | null;
  walletPublicKey: PublicKey | null;
  solanaConnection: Connection;
  isDemoMode: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;

  // SKR Economy
  skrBalance: number;
  skrBalanceFormatted: string;
  skrEarned: number;
  skrSpent: number;
  skrActivity: SKRTransaction[];
  streakMultiplier: number;
  refreshSKRBalance: () => Promise<void>;
  earnSKR: (amount: number, reason: string) => void;
  spendSKR: (amount: number, reason: string) => boolean;
  tipCreator: (creatorAddress: string, amount: number) => Promise<boolean>;
  buyFastPass: (episodeId: string) => Promise<boolean>;
  skrPrices: typeof SKR_PRICES;

  // Comics
  comics: Comic[];
  getComic: (id: string) => Comic | undefined;
  getEpisode: (comicId: string, episodeId: string) => Episode | undefined;

  // Panel Moments
  moments: PanelMoment[];
  collectMoment: (moment: Omit<PanelMoment, 'collectedAt'>) => Promise<void> | void;
  hasMoment: (panelId: string) => boolean;
  upgradeMoment: (momentId: string) => boolean;

  // Reading
  streak: ReadingStreak;
  markEpisodeRead: (comicId: string, episodeId: string) => void;
  readEpisodes: Set<string>;
  fastPassEpisodes: Set<string>;

  // Achievements
  achievements: Achievement[];

  // UI
  showMomentCollected: PanelMoment | null;
  dismissMomentCollected: () => void;
  pendingSKRToast: { amount: number; reason: string; multiplier: number; isFirst: boolean } | null;
  dismissSKRToast: () => void;

  // Creator earnings (reactive to reader actions)
  creatorEarnings: {
    total: number;
    fromReads: number;
    fromTips: number;
    fromCollects: number;
    recentActivity: { type: string; text: string; time: number }[];
  };

  // First-time hints
  firstTimeHints: { momentGlow: boolean; skrEarned: boolean; walletButton: boolean };
  dismissHint: (key: 'momentGlow' | 'skrEarned' | 'walletButton') => void;
}

const defaultStreak: ReadingStreak = {
  currentStreak: 0,
  longestStreak: 0,
  lastReadDate: '',
  milestones: [],
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const solanaConnection = useRef(new Connection(MAINNET_ENDPOINT)).current;
  const authTokenRef = useRef<string | null>(null);

  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletPublicKey, setWalletPublicKey] = useState<PublicKey | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [moments, setMoments] = useState<PanelMoment[]>([]);
  const [streak, setStreak] = useState<ReadingStreak>(defaultStreak);
  const [readEpisodes, setReadEpisodes] = useState<Set<string>>(new Set());
  const [fastPassEpisodes, setFastPassEpisodes] = useState<Set<string>>(new Set());
  const [showMomentCollected, setShowMomentCollected] = useState<PanelMoment | null>(null);
  const [skrBalance, setSKRBalance] = useState(0);
  const [skrEarned, setSKREarned] = useState(0);
  const [skrSpent, setSKRSpent] = useState(0);
  const [skrActivity, setSKRActivity] = useState<SKRTransaction[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>(initAchievements());
  const [pendingSKRToast, setPendingSKRToast] = useState<AppState['pendingSKRToast']>(null);
  const [firstTimeHints, setFirstTimeHints] = useState({
    momentGlow: false,
    skrEarned: false,
    walletButton: false,
  });
  const [creatorEarnings, setCreatorEarnings] = useState({
    total: 312.5,
    fromReads: 187.5,
    fromTips: 89,
    fromCollects: 36,
    recentActivity: [] as { type: string; text: string; time: number }[],
  });

  const streakMultiplier = getStreakMultiplier(streak.currentStreak);

  const addCreatorEarning = useCallback((type: string, amount: number, text: string) => {
    setCreatorEarnings(prev => ({
      total: prev.total + amount,
      fromReads: type === 'read' ? prev.fromReads + amount : prev.fromReads,
      fromTips: type === 'tip' ? prev.fromTips + amount : prev.fromTips,
      fromCollects: type === 'collect' ? prev.fromCollects + amount : prev.fromCollects,
      recentActivity: [
        { type, text, time: Date.now() },
        ...prev.recentActivity,
      ].slice(0, 20),
    }));
  }, []);
  const skrBalanceFormatted = formatSKR(skrBalance);

  // --- SKR Economy ---

  const logActivity = useCallback((type: SKRTransaction['type'], amount: number, reason: string) => {
    const tx: SKRTransaction = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      amount,
      reason,
      timestamp: Date.now(),
    };
    setSKRActivity(prev => [tx, ...prev].slice(0, 50)); // keep last 50
  }, []);

  const earnSKR = useCallback((amount: number, reason: string) => {
    setSKRBalance(prev => prev + amount);
    setSKREarned(prev => prev + amount);
    logActivity('earn', amount, reason);
    // Show toast
    const isFirst = skrEarned === 0;
    setPendingSKRToast({ amount, reason, multiplier: streakMultiplier, isFirst });
  }, [logActivity, skrEarned, streakMultiplier]);

  const spendSKR = useCallback((amount: number, reason: string): boolean => {
    if (skrBalance < amount) return false;
    setSKRBalance(prev => prev - amount);
    setSKRSpent(prev => prev + amount);
    logActivity('spend', amount, reason);
    return true;
  }, [skrBalance, logActivity]);

  const refreshSKRBalance = useCallback(async () => {
    if (walletPublicKey) {
      try {
        const balance = await getSKRBalance(solanaConnection, walletPublicKey);
        if (balance > 0) {
          // Real SKR holder — show actual balance
          setSKRBalance(balance);
          return;
        }
      } catch {
        // RPC error — fall through to demo
      }
    }
    // No real SKR or no wallet — give demo tokens
    if (walletPublicKey || isDemoMode) {
      setSKRBalance(25_000_000); // 25 SKR demo balance
    }
  }, [walletPublicKey, isDemoMode, solanaConnection]);

  const tipCreator = useCallback(async (creatorAddress: string, amount: number): Promise<boolean> => {
    if (isDemoMode) {
      if (skrBalance < amount) return false;
      setSKRBalance(prev => prev - amount);
      setSKRSpent(prev => prev + amount);
      logActivity('tip', amount, 'Tip creator');
      addCreatorEarning('tip', amount / 1_000_000, `Reader tipped ${amount / 1_000_000} SKR`);
      return true;
    }
    if (!walletPublicKey) return false;
    try {
      const creatorPubkey = new PublicKey(creatorAddress);
      const tx = await buildTipTransaction(solanaConnection, walletPublicKey, creatorPubkey, amount);
      await transact(async (wallet: any) => {
        await wallet.authorize({ cluster: 'mainnet-beta', identity: APP_IDENTITY });
        await wallet.signAndSendTransactions({ transactions: [tx] });
      });
      await refreshSKRBalance();
      logActivity('tip', amount, 'Tip creator');
      return true;
    } catch {
      return false;
    }
  }, [isDemoMode, walletPublicKey, solanaConnection, refreshSKRBalance, skrBalance, logActivity]);

  const buyFastPass = useCallback(async (episodeId: string): Promise<boolean> => {
    const cost = SKR_PRICES.FAST_PASS;
    if (isDemoMode) {
      if (skrBalance < cost) return false;
      setSKRBalance(prev => prev - cost);
      setSKRSpent(prev => prev + cost);
      logActivity('spend', cost, 'Fast Pass unlock');
      setFastPassEpisodes(prev => {
        const next = new Set(prev);
        next.add(episodeId);
        return next;
      });
      return true;
    }
    if (!walletPublicKey) return false;
    try {
      const tx = await buildFastPassTransaction(solanaConnection, walletPublicKey);
      await transact(async (wallet: any) => {
        await wallet.authorize({ cluster: 'mainnet-beta', identity: APP_IDENTITY });
        await wallet.signAndSendTransactions({ transactions: [tx] });
      });
      await refreshSKRBalance();
      logActivity('spend', cost, 'Fast Pass unlock');
      setFastPassEpisodes(prev => {
        const next = new Set(prev);
        next.add(episodeId);
        return next;
      });
      return true;
    } catch {
      return false;
    }
  }, [isDemoMode, walletPublicKey, solanaConnection, refreshSKRBalance, skrBalance, logActivity]);

  // --- Wallet ---

  const activateDemoMode = useCallback(() => {
    const demoAddress = 'CVrs...7kM2';
    setWalletConnected(true);
    setWalletAddress(demoAddress);
    setWalletPublicKey(null);
    setIsDemoMode(true);
    setSKRBalance(25_000_000); // 25 SKR demo balance
  }, []);

  const connectWallet = useCallback(async () => {
    try {
      await transact(async (wallet: any) => {
        const authResult = await wallet.authorize({
          cluster: 'mainnet-beta',
          identity: APP_IDENTITY,
        });
        const pubkey = new PublicKey(authResult.accounts[0].address);
        authTokenRef.current = authResult.auth_token;
        setWalletPublicKey(pubkey);
        setWalletAddress(pubkey.toBase58());
        setWalletConnected(true);
        setIsDemoMode(false);
      });
    } catch {
      activateDemoMode();
    }
  }, [activateDemoMode]);

  const disconnectWallet = useCallback(() => {
    if (!isDemoMode && authTokenRef.current) {
      transact(async (wallet: any) => {
        await wallet.deauthorize({ auth_token: authTokenRef.current! });
      }).catch(() => {});
    }
    authTokenRef.current = null;
    setWalletConnected(false);
    setWalletAddress(null);
    setWalletPublicKey(null);
    setIsDemoMode(false);
  }, [isDemoMode]);

  // --- Comics ---

  const getComic = useCallback((id: string) => {
    return demoComics.find(c => c.id === id);
  }, []);

  const getEpisode = useCallback((comicId: string, episodeId: string) => {
    const comic = demoComics.find(c => c.id === comicId);
    return comic?.episodes.find(e => e.id === episodeId);
  }, []);

  // --- Moments ---

  const collectMoment = useCallback(async (moment: Omit<PanelMoment, 'collectedAt'>) => {
    if (!walletConnected) {
      connectWallet();
      return;
    }

    const fullMoment: PanelMoment = {
      ...moment,
      collectedAt: Date.now(),
    };

    // Tier 3: Sign a message via MWA to prove collection intent (on-chain proof)
    if (walletPublicKey && !isDemoMode) {
      try {
        const message = `ComicVerse:collect:${moment.id}:${fullMoment.collectedAt}`;
        const encodedMessage = new TextEncoder().encode(message);
        await transact(async (wallet: any) => {
          await wallet.authorize({ cluster: 'mainnet-beta', identity: APP_IDENTITY });
          const signedMessages = await wallet.signMessages({
            addresses: [walletPublicKey.toBase58()],
            payloads: [encodedMessage],
          });
          // Store signature as on-chain proof
          fullMoment.mintAddress = Buffer.from(signedMessages[0]).toString('base64').slice(0, 44);
        });
      } catch {
        // Signing failed — still collect in demo mode
      }
    }

    setMoments(prev => {
      const updated = [...prev, fullMoment];
      updateAchievements(updated);
      return updated;
    });
    setShowMomentCollected(fullMoment);
    addCreatorEarning('collect', moment.tier === 'bronze' ? 0.5 : 0, `${moment.tier} moment #${moment.editionNumber} collected`);
  }, [walletConnected, walletPublicKey, isDemoMode, connectWallet, addCreatorEarning]);

  const hasMoment = useCallback((panelId: string) => {
    return moments.some(m => m.id === panelId);
  }, [moments]);

  const upgradeMoment = useCallback((momentId: string): boolean => {
    const cost = 5_000_000; // 5 SKR
    if (skrBalance < cost) return false;

    const moment = moments.find(m => m.id === momentId);
    if (!moment || moment.tier !== 'bronze') return false;

    setSKRBalance(prev => prev - cost);
    setSKRSpent(prev => prev + cost);
    logActivity('spend', cost, 'Moment upgrade');

    setMoments(prev => prev.map(m =>
      m.id === momentId ? { ...m, tier: 'silver' as const } : m,
    ));
    return true;
  }, [moments, skrBalance, logActivity]);

  // --- Reading ---

  const markEpisodeRead = useCallback((comicId: string, episodeId: string) => {
    let isNewRead = false;
    setReadEpisodes(prev => {
      if (prev.has(episodeId)) return prev;
      isNewRead = true;
      const next = new Set(prev);
      next.add(episodeId);
      return next;
    });

    if (!isNewRead) return;

    // Update streak
    const today = new Date().toDateString();
    setStreak(prev => {
      if (prev.lastReadDate === today) {
        // Already read today, still award SKR for new episode
        awardReadSKR(prev.currentStreak);
        return prev;
      }

      const yesterday = new Date(Date.now() - 86400000).toDateString();
      const isConsecutive = prev.lastReadDate === yesterday;
      const newStreak = isConsecutive ? prev.currentStreak + 1 : 1;
      const newLongest = Math.max(newStreak, prev.longestStreak);
      const newMilestones = [...prev.milestones];

      [3, 7, 14, 30].forEach(m => {
        if (newStreak >= m && !newMilestones.includes(m)) {
          newMilestones.push(m);
        }
      });

      awardReadSKR(newStreak);

      return {
        currentStreak: newStreak,
        longestStreak: newLongest,
        lastReadDate: today,
        milestones: newMilestones,
      };
    });
  }, []);

  const awardReadSKR = useCallback((currentStreak: number) => {
    if (!walletConnected) return;
    const multiplier = getStreakMultiplier(currentStreak);
    const baseReward = 500_000; // 0.5 SKR
    const reward = Math.round(baseReward * multiplier);
    earnSKR(reward, 'Episode read');
    addCreatorEarning('read', 0.5, 'Reader passed quiz and earned SKR');
  }, [walletConnected, earnSKR, addCreatorEarning]);

  // --- Achievements ---

  const updateAchievements = useCallback((currentMoments: PanelMoment[]) => {
    setAchievements(prev => {
      const comicMomentCounts: Record<string, { total: number; collected: number }> = {};
      for (const comic of demoComics) {
        const total = comic.episodes.reduce(
          (sum, ep) => sum + ep.panels.filter(p => p.isMoment).length, 0,
        );
        const collected = currentMoments.filter(m => m.comicId === comic.id).length;
        comicMomentCounts[comic.id] = { total, collected };
      }

      return checkAchievements(prev, {
        moments: currentMoments,
        readEpisodes,
        totalTipped: skrSpent, // approximate
        streakDays: streak.currentStreak,
        comicMomentCounts,
      });
    });
  }, [readEpisodes, skrSpent, streak.currentStreak]);

  // --- UI ---

  const dismissMomentCollected = useCallback(() => {
    setShowMomentCollected(null);
  }, []);

  const dismissSKRToast = useCallback(() => {
    setPendingSKRToast(null);
  }, []);

  const dismissHint = useCallback((key: 'momentGlow' | 'skrEarned' | 'walletButton') => {
    setFirstTimeHints(prev => ({ ...prev, [key]: true }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        walletConnected,
        walletAddress,
        walletPublicKey,
        solanaConnection,
        isDemoMode,
        connectWallet,
        disconnectWallet,
        skrBalance,
        skrBalanceFormatted,
        skrEarned,
        skrSpent,
        skrActivity,
        streakMultiplier,
        refreshSKRBalance,
        earnSKR,
        spendSKR,
        tipCreator,
        buyFastPass,
        skrPrices: SKR_PRICES,
        comics: demoComics,
        getComic,
        getEpisode,
        moments,
        collectMoment,
        hasMoment,
        upgradeMoment,
        streak,
        markEpisodeRead,
        readEpisodes,
        fastPassEpisodes,
        achievements,
        showMomentCollected,
        dismissMomentCollected,
        pendingSKRToast,
        dismissSKRToast,
        creatorEarnings,
        firstTimeHints,
        dismissHint,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
