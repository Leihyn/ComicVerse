import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '../components/Icon';
import { useApp } from '../context/AppContext';
import { colors } from '../utils/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Base stats + live overlay from reader actions
const BASE_STATS = {
  totalReaders: 2_847,
  totalTips: 142,
  goldClaimed: 47,
  silverClaimed: 389,
  bronzeClaimed: 767,
  avgReadTime: '4.2 min',
};

const SERIES_PERFORMANCE = [
  { title: 'Glass Wallet', readers: 1_842, tips: 89, moments: 743 },
  { title: 'DeFi Unlocked', readers: 1_005, tips: 53, moments: 460 },
];

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60_000) return 'just now';
  if (diff < 3600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86400_000) return `${Math.floor(diff / 3600_000)}h ago`;
  return `${Math.floor(diff / 86400_000)}d ago`;
}

export default function CreatorDashboardScreen({ navigation }: any) {
  const { creatorEarnings } = useApp();

  // Merge live earnings with base data
  const totalEarned = creatorEarnings.total;
  const totalTips = BASE_STATS.totalTips + Math.floor(creatorEarnings.fromTips);

  // Combine seed activity with live activity
  const seedActivity = [
    { type: 'tip', text: 'Reader tipped 2 SKR on Glass Wallet Ep 3', time: Date.now() - 120_000 },
    { type: 'collect', text: 'Gold Moment #48 claimed on Panel 7', time: Date.now() - 300_000 },
    { type: 'read', text: '14 new readers on DeFi Unlocked Ep 1', time: Date.now() - 720_000 },
    { type: 'tip', text: 'Reader tipped 5 SKR on Glass Wallet Ep 1', time: Date.now() - 3600_000 },
    { type: 'collect', text: 'Silver Moment #312 claimed on Panel 3', time: Date.now() - 7200_000 },
  ];
  const allActivity = [
    ...creatorEarnings.recentActivity,
    ...seedActivity,
  ].sort((a, b) => b.time - a.time).slice(0, 8);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Icon name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Creator Dashboard</Text>
          <View style={{ width: 38 }} />
        </View>

        {/* Earnings Hero */}
        <View style={styles.earningsHero}>
          <LinearGradient
            colors={['rgba(167,139,250,0.15)', 'rgba(167,139,250,0.02)']}
            style={StyleSheet.absoluteFillObject}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <Text style={styles.earningsLabel}>Total Earned</Text>
          <Text style={styles.earningsAmount}>{totalEarned.toFixed(1)}</Text>
          <Text style={styles.earningsCurrency}>SKR</Text>
          <View style={styles.earningsSubRow}>
            <View style={styles.earningsStat}>
              <Text style={styles.earningsStatNum}>{totalTips}</Text>
              <Text style={styles.earningsStatLabel}>Tips</Text>
            </View>
            <View style={styles.earningsStatDivider} />
            <View style={styles.earningsStat}>
              <Text style={styles.earningsStatNum}>{BASE_STATS.totalReaders.toLocaleString()}</Text>
              <Text style={styles.earningsStatLabel}>Readers</Text>
            </View>
            <View style={styles.earningsStatDivider} />
            <View style={styles.earningsStat}>
              <Text style={styles.earningsStatNum}>{BASE_STATS.avgReadTime}</Text>
              <Text style={styles.earningsStatLabel}>Avg Read</Text>
            </View>
          </View>
        </View>

        {/* Moment Stats */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>MOMENT COLLECTION</Text>
          <View style={styles.sectionLine} />
        </View>
        <View style={styles.momentGrid}>
          {[
            { label: 'Gold', count: BASE_STATS.goldClaimed, max: 50, color: colors.gold },
            { label: 'Silver', count: BASE_STATS.silverClaimed, max: 500, color: colors.silver || '#CBD5E1' },
            { label: 'Bronze', count: BASE_STATS.bronzeClaimed, max: null, color: colors.bronze || '#D97706' },
          ].map((tier) => (
            <View key={tier.label} style={[styles.momentCard, { borderColor: tier.color + '30' }]}>
              <Text style={[styles.momentTierLabel, { color: tier.color }]}>{tier.label}</Text>
              <Text style={[styles.momentCount, { color: tier.color }]}>{tier.count}</Text>
              <Text style={styles.momentMax}>
                {tier.max ? `of ${tier.max}` : 'unlimited'}
              </Text>
            </View>
          ))}
        </View>

        {/* Series Performance */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>SERIES PERFORMANCE</Text>
          <View style={styles.sectionLine} />
        </View>
        {SERIES_PERFORMANCE.map((series) => (
          <View key={series.title} style={styles.seriesCard}>
            <Text style={styles.seriesTitle}>{series.title}</Text>
            <View style={styles.seriesStats}>
              <View style={styles.seriesStatItem}>
                <Text style={styles.seriesStatNum}>{series.readers.toLocaleString()}</Text>
                <Text style={styles.seriesStatLabel}>readers</Text>
              </View>
              <View style={styles.seriesStatItem}>
                <Text style={[styles.seriesStatNum, { color: colors.solana }]}>{series.tips}</Text>
                <Text style={styles.seriesStatLabel}>tips</Text>
              </View>
              <View style={styles.seriesStatItem}>
                <Text style={[styles.seriesStatNum, { color: colors.gold }]}>{series.moments}</Text>
                <Text style={styles.seriesStatLabel}>moments</Text>
              </View>
            </View>
          </View>
        ))}

        {/* Recent Activity */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>RECENT ACTIVITY</Text>
          <View style={styles.sectionLine} />
        </View>
        {allActivity.map((activity, i) => (
          <View key={i} style={styles.activityRow}>
            <View style={[styles.activityDot, {
              backgroundColor:
                activity.type === 'tip' ? colors.solana + '30' :
                activity.type === 'collect' ? colors.gold + '30' :
                colors.success + '30',
            }]}>
              <Icon
                name={activity.type === 'tip' ? 'heart' : activity.type === 'collect' ? 'diamond' : 'book'}
                size={14}
                color={
                  activity.type === 'tip' ? colors.solana :
                  activity.type === 'collect' ? colors.gold :
                  colors.success
                }
              />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityText}>{activity.text}</Text>
              <Text style={styles.activityTime}>{timeAgo(activity.time)}</Text>
            </View>
          </View>
        ))}

        {/* Creator Actions */}
        <TouchableOpacity
          style={styles.uploadCta}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('UploadEpisode', { seriesTitle: 'Glass Wallet' })}
        >
          <Icon name="arrow-up-circle" size={20} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.uploadCtaTitle}>Upload New Episode</Text>
            <Text style={styles.uploadCtaSub}>Add panels, set moments, publish</Text>
          </View>
          <Icon name="chevron-forward" size={16} color={colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.uploadCta, { borderColor: colors.success + '20' }]}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('CreateSeries')}
        >
          <Icon name="book" size={20} color={colors.success} />
          <View style={{ flex: 1 }}>
            <Text style={styles.uploadCtaTitle}>Create New Series</Text>
            <Text style={styles.uploadCtaSub}>Start a new comic from scratch</Text>
          </View>
          <Icon name="chevron-forward" size={16} color={colors.textMuted} />
        </TouchableOpacity>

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
    paddingTop: 56,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(13,13,20,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: colors.text,
    letterSpacing: 0.5,
  },

  earningsHero: {
    marginHorizontal: 20,
    marginTop: 8,
    padding: 28,
    borderRadius: 20,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.primary + '25',
    alignItems: 'center',
    overflow: 'hidden',
  },
  earningsLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: colors.textMuted,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  earningsAmount: {
    fontSize: 64,
    fontFamily: 'Inter_800ExtraBold',
    color: colors.primary,
    lineHeight: 72,
  },
  earningsCurrency: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
    color: colors.textMuted,
    marginBottom: 24,
  },
  earningsSubRow: {
    flexDirection: 'row',
    width: '100%',
  },
  earningsStat: { flex: 1, alignItems: 'center' },
  earningsStatNum: { fontSize: 18, fontFamily: 'Inter_700Bold', color: colors.text },
  earningsStatLabel: { fontSize: 10, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 2 },
  earningsStatDivider: { width: 1, height: '100%', backgroundColor: colors.border },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 28,
    marginBottom: 14,
    gap: 12,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    color: colors.textMuted,
    letterSpacing: 2.5,
  },
  sectionLine: { flex: 1, height: 1, backgroundColor: colors.border },

  momentGrid: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
  },
  momentCard: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  momentTierLabel: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1,
    marginBottom: 8,
  },
  momentCount: {
    fontSize: 28,
    fontFamily: 'Inter_800ExtraBold',
    lineHeight: 32,
  },
  momentMax: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    marginTop: 2,
  },

  seriesCard: {
    marginHorizontal: 20,
    marginBottom: 10,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  seriesTitle: {
    fontSize: 16,
    fontFamily: 'Bangers_400Regular',
    color: colors.text,
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  seriesStats: {
    flexDirection: 'row',
    gap: 20,
  },
  seriesStatItem: { alignItems: 'center' },
  seriesStatNum: { fontSize: 16, fontFamily: 'Inter_700Bold', color: colors.text },
  seriesStatLabel: { fontSize: 10, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 1 },

  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 8,
    gap: 12,
  },
  activityDot: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityContent: { flex: 1 },
  activityText: { fontSize: 13, fontFamily: 'Inter_400Regular', color: colors.textSecondary },
  activityTime: { fontSize: 10, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 1 },

  uploadCta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 16,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.primary + '20',
    gap: 14,
  },
  uploadCtaTitle: { fontSize: 14, fontFamily: 'Inter_700Bold', color: colors.text },
  uploadCtaSub: { fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 1 },
});
