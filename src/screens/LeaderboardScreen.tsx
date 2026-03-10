import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar,
} from 'react-native';
import Icon from '../components/Icon';
import { useApp } from '../context/AppContext';
import { colors } from '../utils/colors';
import { getLeaderboard, LeaderboardEntry } from '../data/leaderboard';

export default function LeaderboardScreen({ navigation }: any) {
  const { moments, streak, skrEarned, walletAddress } = useApp();

  const leaderboard = getLeaderboard(
    moments.length,
    streak.currentStreak,
    skrEarned,
    walletAddress,
  );

  const renderEntry = (entry: LeaderboardEntry, index: number) => {
    const isTop3 = entry.rank <= 3;
    const medalColors = ['', colors.gold, colors.silver, colors.bronze];
    const medalEmojis = ['', '🥇', '🥈', '🥉'];

    return (
      <View
        key={index}
        style={[
          styles.row,
          entry.isCurrentUser && styles.rowHighlight,
          isTop3 && { borderColor: medalColors[entry.rank] + '40' },
        ]}
      >
        {/* Rank */}
        <View style={[styles.rankBox, isTop3 && { backgroundColor: medalColors[entry.rank] + '15' }]}>
          {isTop3 ? (
            <Text style={styles.medal}>{medalEmojis[entry.rank]}</Text>
          ) : (
            <Text style={styles.rankText}>{entry.rank}</Text>
          )}
        </View>

        {/* User info */}
        <View style={styles.userInfo}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, entry.isCurrentUser && { color: colors.primary }]}>
              {entry.name}
            </Text>
            <View style={[styles.levelBadge, { backgroundColor: entry.levelColor + '15' }]}>
              <Text style={[styles.levelText, { color: entry.levelColor }]}>
                {entry.level}
              </Text>
            </View>
          </View>
          <Text style={styles.address}>{entry.address}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsCol}>
          <Text style={styles.statValue}>{entry.moments}</Text>
          <Text style={styles.statLabel}>moments</Text>
        </View>
        <View style={styles.statsCol}>
          <Text style={[styles.statValue, { color: colors.streakFire }]}>
            {entry.streak}d
          </Text>
          <Text style={styles.statLabel}>streak</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="chevron-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Leaderboard</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Subtitle */}
      <View style={styles.subtitleRow}>
        <Icon name="trophy" size={16} color={colors.gold} />
        <Text style={styles.subtitle}>Top readers across all series</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {leaderboard.map(renderEntry)}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 54,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Inter_800ExtraBold',
    color: colors.text,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  rowHighlight: {
    borderColor: colors.primary + '60',
    backgroundColor: colors.primaryDim,
  },

  rankBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.bgElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  medal: { fontSize: 18 },
  rankText: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: colors.textMuted,
  },

  userInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: colors.text,
  },
  levelBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  levelText: {
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
  },
  address: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    marginTop: 2,
  },

  statsCol: { alignItems: 'center', minWidth: 40 },
  statValue: {
    fontSize: 15,
    fontFamily: 'Inter_800ExtraBold',
    color: colors.text,
  },
  statLabel: {
    fontSize: 9,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
  },
});
