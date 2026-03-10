import React, { useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Dimensions, StatusBar, Image, Animated, Platform,
} from 'react-native';

const logoSource = require('../../assets/logo-trimmed.png');
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '../components/Icon';
import { useApp } from '../context/AppContext';
import { colors } from '../utils/colors';
import ActivityTicker from '../components/ActivityTicker';
import { weeklyReaders, todayMomentsCollected } from '../data/communityPulse';
import { getDailyDropInfo, formatTimeRemaining } from '../data/dailyDrop';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.72;

export default function HomeScreen({ navigation }: any) {
  const {
    comics, moments, walletConnected, connectWallet, walletAddress,
    skrBalanceFormatted, skrBalance, streakMultiplier, streak,
  } = useApp();

  // Ken Burns animation on hero
  const heroScale = useRef(new Animated.Value(1)).current;
  const heroTranslateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(heroScale, { toValue: 1.08, duration: 12000, useNativeDriver: true }),
          Animated.timing(heroTranslateX, { toValue: -10, duration: 12000, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(heroScale, { toValue: 1, duration: 12000, useNativeDriver: true }),
          Animated.timing(heroTranslateX, { toValue: 0, duration: 12000, useNativeDriver: true }),
        ]),
      ]),
    ).start();
  }, []);

  const heroComic = comics[0];
  const allComics = comics;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView showsVerticalScrollIndicator={false} bounces={true} style={Platform.OS === 'web' ? { flex: 1, overflow: 'scroll' as any } : undefined}>

        {/* Hero — Full bleed featured comic with Ken Burns */}
        <TouchableOpacity
          activeOpacity={0.95}
          onPress={() => navigation.navigate('ComicDetail', { comicId: heroComic.id })}
        >
          <View style={styles.hero}>
            <Animated.View style={{
              ...StyleSheet.absoluteFillObject,
              transform: [{ scale: heroScale }, { translateX: heroTranslateX }],
            }}>
              <Image source={heroComic.coverImage} style={styles.heroBg} resizeMode="cover" />
            </Animated.View>
            <LinearGradient
              colors={['rgba(6,6,9,0.3)', 'rgba(6,6,9,0.1)', 'rgba(6,6,9,0.85)', 'rgba(6,6,9,1)']}
              locations={[0, 0.3, 0.7, 1]}
              style={StyleSheet.absoluteFillObject}
            />

            {/* Top Bar */}
            <View style={styles.topBar}>
              <Image source={logoSource} style={styles.logo} resizeMode="contain" />
              <TouchableOpacity
                style={styles.walletBtn}
                onPress={(e) => {
                  e.stopPropagation?.();
                  if (walletConnected) navigation.navigate('Profile');
                  else connectWallet();
                }}
              >
                {walletConnected ? (
                  <View style={styles.walletConnectedRow}>
                    <View style={styles.walletDot} />
                    <Text style={styles.walletText}>{walletAddress}</Text>
                    {skrBalance > 0 && (
                      <View style={styles.skrPill}>
                        <Text style={styles.skrPillText}>
                          {skrBalanceFormatted}
                          {streakMultiplier > 1 ? ` ${streakMultiplier}x` : ''}
                        </Text>
                      </View>
                    )}
                    {moments.length > 0 && (
                      <View style={styles.momentBadge}>
                        <Text style={styles.momentBadgeText}>{moments.length}</Text>
                      </View>
                    )}
                  </View>
                ) : (
                  <View style={styles.walletConnectedRow}>
                    <Icon name="wallet-outline" size={15} color={colors.primary} />
                    <Text style={[styles.walletText, { color: colors.primary }]}>Connect</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* Hero Content */}
            <View style={styles.heroContent}>
              <View style={styles.featuredPill}>
                <View style={styles.featuredDot} />
                <Text style={styles.featuredText}>FEATURED</Text>
              </View>
              <Text style={styles.heroTitle}>{heroComic.title}</Text>
              <Text style={styles.heroGenre}>{heroComic.genre}</Text>
              <Text style={styles.heroDesc} numberOfLines={2}>{heroComic.description}</Text>
              <View style={styles.heroActions}>
                <TouchableOpacity
                  style={styles.readNowBtn}
                  onPress={() => {
                    const ep = heroComic.episodes[0];
                    if (ep) navigation.navigate('Reader', { comicId: heroComic.id, episodeId: ep.id });
                  }}
                >
                  <Icon name="play" size={14} color="#000" />
                  <Text style={styles.readNowText}>Read Now</Text>
                </TouchableOpacity>
                <View style={styles.heroStats}>
                  <View style={styles.heroStatItem}>
                    <Text style={styles.heroStatFire}>{'\ud83d\udd25'}</Text>
                    <Text style={styles.heroStatText}>{todayMomentsCollected} moments</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* Activity Ticker */}
        <ActivityTicker />

        {/* Daily Moment Drop Banner */}
        {(() => {
          const drop = getDailyDropInfo();
          return (
            <TouchableOpacity
              style={styles.dailyDrop}
              onPress={() => {
                // Find the comic with this panel and navigate to it
                const comic = comics.find(c =>
                  c.episodes.some(e => e.panels.some(p => p.id === drop.panelId))
                );
                if (comic) navigation.navigate('ComicDetail', { comicId: comic.id });
              }}
              activeOpacity={0.85}
            >
              <View style={styles.dailyDropIcon}>
                <Icon name="diamond" size={20} color={colors.gold} />
              </View>
              <View style={styles.dailyDropContent}>
                <View style={styles.dailyDropHeader}>
                  <Text style={styles.dailyDropTitle}>Daily Moment Drop</Text>
                  <View style={styles.dailyDropTimer}>
                    <Icon name="time-outline" size={12} color={colors.streakFire} />
                    <Text style={styles.dailyDropTimerText}>{formatTimeRemaining(drop.msRemaining)}</Text>
                  </View>
                </View>
                <Text style={styles.dailyDropSub}>
                  {drop.comicTitle} · {drop.claimed}/{drop.maxEditions} claimed
                </Text>
              </View>
              <Icon name="chevron-forward" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          );
        })()}

        {/* Trending Section — Horizontal Scroll */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>TRENDING</Text>
          <View style={styles.sectionLine} />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}
          decelerationRate="fast"
          snapToInterval={CARD_WIDTH + 14}
        >
          {allComics.map((comic, idx) => {
            const readers = weeklyReaders[comic.id] || 0;
            return (
              <TouchableOpacity
                key={comic.id}
                style={styles.trendCard}
                onPress={() => navigation.navigate('ComicDetail', { comicId: comic.id })}
                activeOpacity={0.9}
              >
                <Image source={comic.coverImage} style={styles.trendCover} resizeMode="cover" />
                <LinearGradient
                  colors={['transparent', 'rgba(6,6,9,0.95)']}
                  style={styles.trendGradient}
                />
                <View style={styles.trendContent}>
                  <View style={styles.trendRank}>
                    <Text style={styles.trendRankText}>{idx + 1}</Text>
                  </View>
                  <View style={styles.trendInfo}>
                    <Text style={styles.trendGenre}>{comic.genre}</Text>
                    <Text style={styles.trendTitle}>{comic.title}</Text>
                    <View style={styles.trendMeta}>
                      <Text style={styles.trendMetaText}>
                        {comic.episodes.length} ep · {readers} readers
                      </Text>
                      <View style={styles.trendMoments}>
                        <Text style={styles.trendMomentStar}>{'\ud83d\udd25'}</Text>
                        <Text style={styles.trendMomentText}>{comic.panelMomentCount}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Creator Spotlight — Vertical List */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>CREATOR SPOTLIGHT</Text>
          <View style={styles.sectionLine} />
        </View>
        {allComics.map(comic => {
          const collected = moments.filter(m => m.comicId === comic.id).length;
          const readers = weeklyReaders[comic.id] || 0;
          return (
            <TouchableOpacity
              key={comic.id + '-list'}
              style={styles.listCard}
              onPress={() => navigation.navigate('ComicDetail', { comicId: comic.id })}
              activeOpacity={0.85}
            >
              <Image source={comic.coverImage} style={styles.listCover} resizeMode="cover" />
              <View style={styles.listContent}>
                <Text style={styles.listGenre}>{comic.genre.toUpperCase()}</Text>
                <Text style={styles.listTitle}>{comic.title}</Text>
                <Text style={styles.listCreator}>by {comic.creator}</Text>
                <View style={styles.listBottom}>
                  <Text style={styles.listMeta}>
                    {comic.episodes.length} episodes · {readers} readers
                  </Text>
                  {collected > 0 && (
                    <View style={styles.listCollected}>
                      <Text style={styles.listCollectedText}>
                        \u2605 {collected}/{comic.panelMomentCount}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
              <View style={styles.listArrow}>
                <Icon name="chevron-forward" size={18} color={colors.textMuted} />
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Creator CTA */}
        <TouchableOpacity
          style={styles.creatorCta}
          onPress={() => navigation.navigate('CreatorDashboard')}
          activeOpacity={0.85}
        >
          <View style={styles.creatorCtaIcon}>
            <Icon name="paper-plane" size={16} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.creatorCtaTitle}>Are you a creator?</Text>
            <Text style={styles.creatorCtaSub}>Publish on ComicVerse. Earn from every read.</Text>
          </View>
          <Icon name="chevron-forward" size={16} color={colors.textMuted} />
        </TouchableOpacity>

        {/* Leaderboard CTA */}
        <TouchableOpacity
          style={styles.leaderboardCta}
          onPress={() => navigation.navigate('Leaderboard')}
          activeOpacity={0.85}
        >
          <Icon name="trophy" size={18} color={colors.gold} />
          <Text style={styles.leaderboardCtaText}>View Reader Leaderboard</Text>
          <Icon name="chevron-forward" size={16} color={colors.textMuted} />
        </TouchableOpacity>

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
          <TouchableOpacity style={styles.navTab}>
            <Icon name="book" size={21} color={colors.primary} />
            <Text style={[styles.navTabText, { color: colors.primary }]}>Browse</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navTab} onPress={() => navigation.navigate('Collection')}>
            <View>
              <Icon name="diamond-outline" size={21} color={colors.textMuted} />
              {moments.length > 0 && (
                <View style={styles.navBadge}>
                  <Text style={styles.navBadgeText}>{moments.length}</Text>
                </View>
              )}
            </View>
            <Text style={styles.navTabText}>Collection</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navTab} onPress={() => navigation.navigate('Profile')}>
            <Icon name="person-outline" size={21} color={colors.textMuted} />
            <Text style={styles.navTabText}>Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  // Hero
  hero: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.58,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  heroBg: {
    width: '100%',
    height: '100%',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: 52,
    paddingHorizontal: 20,
    zIndex: 2,
  },
  logo: {
    width: 100,
    height: 30,
    opacity: 0.9,
  },
  walletBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(13,13,20,0.85)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  walletConnectedRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  walletDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success },
  walletText: { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: colors.textSecondary },
  skrPill: {
    backgroundColor: 'rgba(167, 139, 250, 0.15)',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  skrPillText: { fontSize: 9, fontFamily: 'Inter_700Bold', color: colors.solana },
  momentBadge: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  momentBadgeText: { fontSize: 9, fontFamily: 'Inter_700Bold', color: '#fff' },

  heroContent: { paddingHorizontal: 20, paddingBottom: 20, zIndex: 2 },
  featuredPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: 'rgba(167, 139, 250, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 12,
  },
  featuredDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.primary },
  featuredText: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    color: colors.primary,
    letterSpacing: 1.5,
  },
  heroTitle: {
    fontSize: 34,
    fontFamily: 'Bangers_400Regular',
    color: '#fff',
    letterSpacing: 1.5,
  },
  heroGenre: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: colors.textMuted,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroDesc: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
    lineHeight: 19,
    marginTop: 8,
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 16,
  },
  readNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#fff',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 24,
  },
  readNowText: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#000' },
  heroStats: { flexDirection: 'row', gap: 14 },
  heroStatItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  heroStatText: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: colors.textMuted },
  heroStatFire: { fontSize: 12 },

  // Section Headers
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 28,
    marginBottom: 16,
    gap: 12,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    color: colors.textMuted,
    letterSpacing: 2.5,
  },
  sectionLine: { flex: 1, height: 1, backgroundColor: colors.border },

  // Trending Carousel
  carousel: { paddingLeft: 20, paddingRight: 6 },
  trendCard: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 0.62,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 14,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  trendCover: { width: '100%', height: '100%', position: 'absolute' },
  trendGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '70%' },
  trendContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
  },
  trendRank: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(167, 139, 250, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.3)',
  },
  trendRankText: { fontSize: 16, fontFamily: 'Inter_800ExtraBold', color: colors.primary },
  trendInfo: { flex: 1 },
  trendGenre: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    color: colors.textMuted,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  trendTitle: {
    fontSize: 20,
    fontFamily: 'Bangers_400Regular',
    color: '#fff',
    letterSpacing: 0.5,
  },
  trendMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  trendMetaText: { fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.textMuted },
  trendMoments: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  trendMomentStar: { fontSize: 11 },
  trendMomentText: { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: colors.gold },

  // List Cards
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  listCover: { width: 80, height: 100 },
  listContent: { flex: 1, paddingHorizontal: 14, paddingVertical: 12 },
  listGenre: {
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    color: colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: 3,
  },
  listTitle: { fontSize: 18, fontFamily: 'Bangers_400Regular', color: '#fff', letterSpacing: 0.5 },
  listCreator: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    marginTop: 1,
  },
  listBottom: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  listMeta: { fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.textMuted },
  listCollected: {
    backgroundColor: colors.goldDim,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  listCollectedText: { fontSize: 10, fontFamily: 'Inter_700Bold', color: colors.gold },
  listArrow: { paddingRight: 14 },

  // Daily Drop
  dailyDrop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 4,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.gold + '25',
    gap: 12,
  },
  dailyDropIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.goldDim,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dailyDropContent: { flex: 1 },
  dailyDropHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dailyDropTitle: { fontSize: 14, fontFamily: 'Inter_700Bold', color: colors.gold },
  dailyDropTimer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dailyDropTimerText: { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: colors.streakFire },
  dailyDropSub: { fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 2 },

  // Leaderboard CTA
  creatorCta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 16,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.primary + '20',
    gap: 12,
  },
  creatorCtaIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryDim,
    justifyContent: 'center',
    alignItems: 'center',
  },
  creatorCtaTitle: { fontSize: 14, fontFamily: 'Inter_700Bold', color: colors.text },
  creatorCtaSub: { fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 1 },

  leaderboardCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 14,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  leaderboardCtaText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: colors.textSecondary, flex: 1 },

  // Bottom Nav — 3 tabs
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  navGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  navContent: {
    flexDirection: 'row',
    paddingBottom: 28,
    paddingTop: 12,
    backgroundColor: 'rgba(6,6,9,0.97)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  navTab: { flex: 1, alignItems: 'center', gap: 3 },
  navTabText: { fontSize: 10, fontFamily: 'Inter_600SemiBold', color: colors.textMuted },
  navBadge: {
    position: 'absolute',
    top: -3,
    right: -11,
    backgroundColor: colors.primary,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  navBadgeText: { fontSize: 9, fontFamily: 'Inter_700Bold', color: '#fff' },
});
