import { ImageSourcePropType } from 'react-native';

export type ImageSource = ImageSourcePropType;

export interface PanelMoment {
  id: string;
  panelIndex: number;
  tier: 'gold' | 'silver' | 'bronze';
  editionNumber: number;
  maxEdition: number;
  comicId: string;
  episodeId: string;
  imageSource: ImageSource;
  collectedAt: number;
  mintAddress?: string;
}

export interface Comic {
  id: string;
  title: string;
  creator: string;
  coverImage: ImageSource;
  description: string;
  genre: string;
  episodes: Episode[];
  totalReaders: number;
  panelMomentCount: number;
}

export interface Episode {
  id: string;
  comicId: string;
  number: number;
  title: string;
  panels: Panel[];
  releasedAt: number;
  readCount: number;
}

export interface Panel {
  id: string;
  imageSource: ImageSource;
  isMoment: boolean;
  momentTier?: 'gold' | 'silver' | 'bronze';
  momentsCollected?: number;
  momentThresholds?: {
    gold: number;
    silver: number;
  };
}

export interface ReadingStreak {
  currentStreak: number;
  longestStreak: number;
  lastReadDate: string;
  milestones: number[];
}

export interface UserProfile {
  wallet: string;
  moments: PanelMoment[];
  streak: ReadingStreak;
  readHistory: { comicId: string; episodeId: string; readAt: number }[];
}

export interface SKRTransaction {
  id: string;
  type: 'earn' | 'spend' | 'tip';
  amount: number;
  reason: string;
  timestamp: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedAt?: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface EpisodeQuiz {
  episodeId: string;
  questions: QuizQuestion[];
  passThreshold: number; // number correct to pass
}
