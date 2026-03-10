import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar, Image, Dimensions, FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '../components/Icon';
import { useApp } from '../context/AppContext';
import { colors, tierColors } from '../utils/colors';
import { formatSKR } from '../utils/skr';
import { PanelMoment } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// --- Reader Level System ---

interface ReaderLevel {
  rank: string;
  title: string;
  tier: 'bronze' | 'silver' | 'gold';
  minXP: number;
  maxXP: number;
}

const READER_LEVELS: ReaderLevel[] = [
  { rank: '1', title: 'New Reader',       tier: 'bronze', minXP: 0,    maxXP: 50 },
  { rank: '2', title: 'Page Turner',      tier: 'bronze', minXP: 50,   maxXP: 150 },
  { rank: '3', title: 'Collector',        tier: 'silver', minXP: 150,  maxXP: 350 },
  { rank: '4', title: 'Devoted Reader',   tier: 'silver', minXP: 350,  maxXP: 600 },
  { rank: '5', title: 'Superfan',         tier: 'gold',   minXP: 600,  maxXP: 1000 },
  { rank: '6', title: 'Legend',           tier: 'gold',   minXP: 1000, maxXP: 2000 },
];

function calculateXP(params: {
  momentsCount: number;
  goldCount: number;
  seriesRead: number;
  streakDays: number;
  skrEarned: number;
  skrSpent: number;
}): number {
  return (
    params.momentsCount * 20 +
    params.goldCount * 30 +
    params.seriesRead * 40 +
    params.streakDays * 10 +
    Math.floor(params.skrEarned / 1_000_000) * 5 +
    Math.floor(params.skrSpent / 1_000_000) * 5
  );
}

function getReaderLevel(xp: number): ReaderLevel {
  for (let i = READER_LEVELS.length - 1; i >= 0; i--) {
    if (xp >= READER_LEVELS[i].minXP) return READER_LEVELS[i];
  }
  return READER_LEVELS[0];
}

// --- Mini Moment Card for horizontal scroll ---

function MiniMoment({ moment }: { moment: PanelMoment }) {
  const tc = tierColors[moment.tier];
  return (
    <View style={[miniStyles.card, { borderColor: tc.border + '40' }]}>
      <Image source={moment.imageSource} style={miniStyles.image} resizeMode="cover" />
      <View style={[miniStyles.tierDot, { backgroundColor: tc.border }]} />
      <Text style={[miniStyles.edition, { color: tc.text }]}>#{moment.editionNumber}</Text>
    </View>
  );
}

const miniStyles = StyleSheet.create({
  card: {
    width: 72,
    height: 100,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1.5,
    marginRight: 10,
    position: 'relative',
  },
  image: { width: '100%', height: '100%' },
  tierDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  edition: {
    position: 'absolute',
    bottom: 4,
    left: 5,
    fontSize: 10,
    fontFamily: 'Inter_800ExtraBold',
  },
});

// --- Main Profile Screen ---

export default function ProfileScreen({ navigation }: any) {
  const {
    walletConnected, walletAddress, disconnectWallet, connectWallet,
    streak, streakMultiplier, skrBalance, skrBalanceFormatted,
    skrEarned, skrSpent, skrActivity, achievements, moments,
    readEpisodes,
  } = useApp();

  const [showActivity, setShowActivity] = useState(false);

  // Calculate stats
  const goldCount = moments.filter(m => m.tier === 'gold').length;
  const silverCount = moments.filter(m => m.tier === 'silver').length;
  const bronzeCount = moments.filter(m => m.tier === 'bronze').length;

  const seriesRead = new Set<string>();
  readEpisodes.forEach(epId => {
    const parts = epId.split('-');
    if (parts.length >= 2) seriesRead.add(parts[0]);
  });

  // XP & Level
  const xp = calculateXP({
    momentsCount: moments.length,
    goldCount,
    seriesRead: seriesRead.size,
    streakDays: streak.currentStreak,
    skrEarned,
    skrSpent,
  });
  const level = getReaderLevel(xp);
  const tc = tierColors[level.tier];
  const xpProgress = Math.min((xp - level.minXP) / (level.maxXP - level.minXP), 1);

  // Rarest moments for horizontal scroll (gold first, then silver, then newest)
  const rarestMoments = [...moments].sort((a, b) => {
    const tierOrder = { gold: 0, silver: 1, bronze: 2 };
    if (tierOrder[a.tier] !== tierOrder[b.tier]) return tierOrder[a.tier] - tierOrder[b.tier];
    return b.collectedAt - a.collectedAt;
  });

  const earnedAchievements = achievements.filter(a => a.earned);
  const lockedAchievements = achievements.filter(a => !a.earned);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Reader Identity Card (Hero) ── */}
        <View style={[styles.heroCard, { borderColor: tc.border + '30' }]}>
          {/* Rank badge */}
          <View style={[styles.rankBadge, { backgroundColor: tc.bg, borderColor: tc.border + '60' }]}>
            <Text style={[styles.rankIcon, { color: tc.text }]}>
              {level.tier === 'gold' ? '\u2605' : level.tier === 'silver' ? '\u25c6' : '\u25cf'}
            </Text>
            <Text style={[styles.rankTitle, { color: tc.text }]}>{level.title}</Text>
          </View>

          {/* Avatar + wallet */}
          <View style={styles.heroIdentity}>
            <View style={[styles.heroAvatar, { borderColor: tc.border + '50' }]}>
              <Icon name="person" size={26} color={tc.border} />
            </View>
            <View style={{ flex: 1 }}>
              {walletConnected ? (
                <>
                  <Text style={styles.heroAddr}>{walletAddress}</Text>
                  <View style={styles.connectedRow}>
                    <View style={styles.connectedDot} />
                    <Text style={styles.connectedText}>Connected</Text>
                  </View>
                </>
              ) : (
                <TouchableOpacity onPress={connectWallet}>
                  <Text style={styles.connectBtn}>Connect Wallet</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* XP Progress */}
          <View style={styles.xpSection}>
            <View style={styles.xpRow}>
              <Text style={styles.xpLabel}>Level {level.rank}</Text>
              <Text style={styles.xpValue}>{xp} XP</Text>
            </View>
            <View style={styles.xpBarBg}>
              <View style={[styles.xpBarFill, { width: `${xpProgress * 100}%`, backgroundColor: tc.border }]} />
            </View>
            <Text style={styles.xpNext}>
              {level.maxXP - xp > 0 ? `${level.maxXP - xp} XP to next level` : 'Max level reached'}
            </Text>
          </View>

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statCell}>
              <Text style={styles.statNum}>{moments.length}</Text>
              <Text style={styles.statLabel}>Moments</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCell}>
              <Text style={styles.statNum}>{seriesRead.size}</Text>
              <Text style={styles.statLabel}>Series</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCell}>
              <Text style={[styles.statNum, { color: colors.streakFire }]}>
                {streak.currentStreak > 0 ? `${streak.currentStreak}d` : '-'}
              </Text>
              <Text style={styles.statLabel}>Streak</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCell}>
              <Text style={[styles.statNum, { color: colors.solana }]}>{skrBalanceFormatted}</Text>
              <Text style={styles.statLabel}>SKR</Text>
            </View>
          </View>

          {/* SKR Earned/Spent row */}
          <View style={styles.skrMiniRow}>
            <Text style={[styles.skrMiniValue, { color: colors.success }]}>+{formatSKR(skrEarned)}</Text>
            <Text style={styles.skrMiniLabel}>earned</Text>
            <View style={styles.skrMiniDot} />
            <Text style={[styles.skrMiniValue, { color: colors.danger }]}>-{formatSKR(skrSpent)}</Text>
            <Text style={styles.skrMiniLabel}>spent</Text>
            {streakMultiplier > 1 && (
              <>
                <View style={styles.skrMiniDot} />
                <Text style={[styles.skrMiniValue, { color: colors.solana }]}>{streakMultiplier}x</Text>
                <Text style={styles.skrMiniLabel}>multiplier</Text>
              </>
            )}
          </View>

          {/* Disconnect */}
          {walletConnected && (
            <TouchableOpacity onPress={disconnectWallet} style={styles.disconnectBtn}>
              <Text style={styles.disconnectText}>Disconnect</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ── Your Collection at a Glance ── */}
        {rarestMoments.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>YOUR COLLECTION</Text>
              <View style={styles.sectionLine} />
              <TouchableOpacity onPress={() => navigation.navigate('Collection')}>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={rarestMoments.slice(0, 10)}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={m => m.id}
              contentContainerStyle={{ paddingHorizontal: 20 }}
              renderItem={({ item }) => <MiniMoment moment={item} />}
            />
            {/* Tier counts below the scroll */}
            <View style={styles.tierCountRow}>
              {goldCount > 0 && (
                <View style={[styles.tierCountPill, { borderColor: colors.gold + '30' }]}>
                  <Text style={{ color: tierColors.gold.text, fontSize: 10 }}>{'\u2605'}</Text>
                  <Text style={[styles.tierCountText, { color: tierColors.gold.text }]}>{goldCount}</Text>
                </View>
              )}
              {silverCount > 0 && (
                <View style={[styles.tierCountPill, { borderColor: colors.silver + '30' }]}>
                  <Text style={{ color: tierColors.silver.text, fontSize: 10 }}>{'\u25c6'}</Text>
                  <Text style={[styles.tierCountText, { color: tierColors.silver.text }]}>{silverCount}</Text>
                </View>
              )}
              {bronzeCount > 0 && (
                <View style={[styles.tierCountPill, { borderColor: colors.bronze + '30' }]}>
                  <Text style={{ color: tierColors.bronze.text, fontSize: 10 }}>{'\u25cf'}</Text>
                  <Text style={[styles.tierCountText, { color: tierColors.bronze.text }]}>{bronzeCount}</Text>
                </View>
              )}
            </View>
          </>
        )}

        {/* ── Milestone Badges ── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>MILESTONES</Text>
          <View style={styles.sectionLine} />
          <Text style={styles.sectionCount}>
            {earnedAchievements.length}/{achievements.length}
          </Text>
        </View>

        {/* Earned badges */}
        {earnedAchievements.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
          >
            {earnedAchievements.map(a => (
              <View key={a.id} style={[styles.badgeEarned, { borderColor: tc.border + '30' }]}>
                <Text style={styles.badgeIcon}>{a.icon}</Text>
                <Text style={styles.badgeName}>{a.name}</Text>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Locked badges — compact row */}
        {lockedAchievements.length > 0 && (
          <View style={styles.lockedRow}>
            {lockedAchievements.map(a => (
              <View key={a.id} style={styles.badgeLocked}>
                <Text style={styles.badgeIconLocked}>{a.icon}</Text>
                <Text style={styles.badgeNameLocked} numberOfLines={1}>{a.name}</Text>
                <Text style={styles.badgeDesc} numberOfLines={1}>{a.description}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ── Recent Activity ── */}
        {skrActivity.length > 0 && (
          <>
            <TouchableOpacity
              style={styles.sectionHeader}
              onPress={() => setShowActivity(!showActivity)}
              activeOpacity={0.7}
            >
              <Text style={styles.sectionLabel}>RECENT ACTIVITY</Text>
              <View style={styles.sectionLine} />
              <Icon
                name={showActivity ? 'chevron-up' : 'chevron-down'}
                size={14}
                color={colors.textMuted}
              />
            </TouchableOpacity>

            {showActivity && (
              <View style={styles.activityList}>
                {skrActivity.slice(0, 10).map(tx => (
                  <View key={tx.id} style={styles.activityRow}>
                    <Text style={[
                      styles.activityAmount,
                      { color: tx.type === 'earn' ? colors.success : colors.danger },
                    ]}>
                      {tx.type === 'earn' ? '+' : '-'}{formatSKR(tx.amount)}
                    </Text>
                    <Text style={styles.activityReason} numberOfLines={1}>{tx.reason}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Nav — 3 Tabs */}
      <View style={styles.bottomNav}>
        <LinearGradient
          colors={['rgba(6,6,9,0)', 'rgba(6,6,9,0.95)', 'rgba(6,6,9,1)']}
          style={styles.navGradient}
          pointerEvents="none"
        />
        <View style={styles.navContent}>
          <TouchableOpacity style={styles.navTab} onPress={() => navigation.navigate('Home')}>
            <Icon name="book-outline" size={21} color={colors.textMuted} />
            <Text style={styles.navText}>Browse</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navTab} onPress={() => navigation.navigate('Collection')}>
            <Icon name="diamond-outline" size={21} color={colors.textMuted} />
            <Text style={styles.navText}>Collection</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navTab}>
            <Icon name="person" size={21} color={colors.primary} />
            <Text style={[styles.navText, { color: colors.primary }]}>Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  // ── Hero Card ──
  heroCard: {
    marginHorizontal: 16,
    marginTop: 54,
    backgroundColor: colors.bgCard,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
  },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
    marginBottom: 16,
  },
  rankIcon: { fontSize: 12 },
  rankTitle: { fontSize: 11, fontFamily: 'Inter_800ExtraBold', letterSpacing: 2 },
  heroIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  heroAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.bgElevated,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  heroAddr: { fontSize: 13, fontFamily: 'Inter_700Bold', color: colors.text },
  connectedRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  connectedDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.success },
  connectedText: { fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.success },
  connectBtn: { fontSize: 14, fontFamily: 'Inter_700Bold', color: colors.primary },

  // XP
  xpSection: { marginBottom: 16 },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  xpLabel: { fontSize: 11, fontFamily: 'Inter_700Bold', color: colors.textMuted },
  xpValue: { fontSize: 11, fontFamily: 'Inter_700Bold', color: colors.textSecondary },
  xpBarBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.bgElevated,
    overflow: 'hidden',
  },
  xpBarFill: { height: '100%', borderRadius: 3 },
  xpNext: { fontSize: 10, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 4 },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    backgroundColor: colors.bgElevated,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  statCell: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: 28, backgroundColor: colors.border },
  statNum: { fontSize: 18, fontFamily: 'Inter_800ExtraBold', color: colors.text },
  statLabel: { fontSize: 9, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 2 },

  // SKR mini row
  skrMiniRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingTop: 4,
  },
  skrMiniValue: { fontSize: 11, fontFamily: 'Inter_700Bold' },
  skrMiniLabel: { fontSize: 10, fontFamily: 'Inter_400Regular', color: colors.textMuted },
  skrMiniDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.textMuted, marginHorizontal: 4 },

  disconnectBtn: { alignSelf: 'center', marginTop: 12 },
  disconnectText: { fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.danger },

  // ── Section Headers ──
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 26,
    marginBottom: 12,
    gap: 10,
  },
  sectionLabel: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    color: colors.textMuted,
    letterSpacing: 2.5,
  },
  sectionLine: { flex: 1, height: 1, backgroundColor: colors.border },
  sectionCount: { fontSize: 11, fontFamily: 'Inter_700Bold', color: colors.textMuted },
  seeAll: { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: colors.primary },

  // ── Collection glance ──
  tierCountRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    marginTop: 10,
  },
  tierCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: colors.bgCard,
  },
  tierCountText: { fontSize: 11, fontFamily: 'Inter_700Bold' },

  // ── Badges ──
  badgeEarned: {
    alignItems: 'center',
    backgroundColor: 'rgba(167, 139, 250, 0.06)',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    width: 90,
  },
  badgeIcon: { fontSize: 22, marginBottom: 6 },
  badgeName: { fontSize: 10, fontFamily: 'Inter_700Bold', color: colors.text, textAlign: 'center' },

  lockedRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 20,
    marginTop: 10,
  },
  badgeLocked: {
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.border,
    width: (SCREEN_WIDTH - 56) / 3,
    opacity: 0.45,
  },
  badgeIconLocked: { fontSize: 18, marginBottom: 4 },
  badgeNameLocked: { fontSize: 9, fontFamily: 'Inter_700Bold', color: colors.textMuted, textAlign: 'center' },
  badgeDesc: { fontSize: 8, fontFamily: 'Inter_400Regular', color: colors.textMuted, textAlign: 'center', marginTop: 2 },

  // ── Activity ──
  activityList: {
    marginHorizontal: 20,
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  activityAmount: { fontSize: 12, fontFamily: 'Inter_700Bold', width: 80 },
  activityReason: { fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.textSecondary, flex: 1 },

  // ── Bottom Nav ──
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  navGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 100 },
  navContent: {
    flexDirection: 'row',
    paddingBottom: 28,
    paddingTop: 12,
    backgroundColor: 'rgba(6,6,9,0.97)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  navTab: { flex: 1, alignItems: 'center', gap: 3 },
  navText: { fontSize: 10, fontFamily: 'Inter_600SemiBold', color: colors.textMuted },
});
