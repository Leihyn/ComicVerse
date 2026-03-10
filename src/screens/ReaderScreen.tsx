import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Image,
  Dimensions, StatusBar, Animated, NativeSyntheticEvent, NativeScrollEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '../components/Icon';
import { useApp } from '../context/AppContext';
import { colors } from '../utils/colors';
import MomentGlow from '../components/MomentGlow';
import MomentCollectedModal from '../components/MomentCollectedModal';
import WalletConnectModal from '../components/WalletConnectModal';
import SKRToast from '../components/SKRToast';
import { Panel } from '../types';
import { formatSKR, SKR_PRICES } from '../utils/skr';
import { getCollectorCount } from '../data/communityPulse';
import { getQuizForEpisode } from '../data/quizzes';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const PANEL_HEIGHT = SCREEN_WIDTH * 1.4;

// Component for panel entrance animation
function AnimatedPanel({ children, index }: { children: React.ReactNode; index: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  const hasAnimated = useRef(false);

  const onLayout = useCallback(() => {
    if (hasAnimated.current) return;
    hasAnimated.current = true;
    // Stagger based on initial visibility
    const delay = index < 2 ? index * 150 : 0;
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, delay, useNativeDriver: true }),
    ]).start();
  }, [index]);

  return (
    <Animated.View
      onLayout={onLayout}
      style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
    >
      {children}
    </Animated.View>
  );
}

export default function ReaderScreen({ route, navigation }: any) {
  const { comicId, episodeId } = route.params;
  const {
    getComic, getEpisode, collectMoment, hasMoment,
    showMomentCollected, dismissMomentCollected,
    walletConnected, connectWallet, skrBalance, spendSKR, isDemoMode,
    pendingSKRToast, dismissSKRToast, readEpisodes,
  } = useApp();

  const comic = getComic(comicId);
  const episode = getEpisode(comicId, episodeId);

  const [currentPanelIndex, setCurrentPanelIndex] = useState(0);
  const [showUI, setShowUI] = useState(true);
  const [visibleMoments, setVisibleMoments] = useState<Set<number>>(new Set());
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [pendingCollect, setPendingCollect] = useState<{ panel: Panel; index: number } | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const uiTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // SKR is now earned by passing the quiz — no auto-award

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, { toValue: 0, duration: 400, useNativeDriver: true }).start();
      setShowUI(false);
    }, 4000);
    return () => clearTimeout(timer);
  }, []);

  const resetUITimer = useCallback(() => {
    setShowUI(true);
    Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    if (uiTimeout.current) clearTimeout(uiTimeout.current);
    uiTimeout.current = setTimeout(() => {
      Animated.timing(fadeAnim, { toValue: 0, duration: 400, useNativeDriver: true }).start();
      setShowUI(false);
    }, 3000);
  }, []);

  const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!episode) return;
    const y = e.nativeEvent.contentOffset.y;
    const idx = Math.min(Math.floor(y / PANEL_HEIGHT), episode.panels.length - 1);
    if (idx >= 0) setCurrentPanelIndex(idx);

    const newVisible = new Set<number>();
    episode.panels.forEach((panel, i) => {
      if (panel.isMoment) {
        const panelTop = i * PANEL_HEIGHT;
        const panelBottom = panelTop + PANEL_HEIGHT;
        const viewTop = y;
        const viewBottom = y + SCREEN_HEIGHT;
        if (panelTop < viewBottom - 100 && panelBottom > viewTop + 100) {
          newVisible.add(i);
        }
      }
    });
    setVisibleMoments(newVisible);
  }, [episode]);

  const handleCollect = useCallback((panel: Panel, index: number) => {
    if (!episode || !comic) return;
    if (!walletConnected) {
      setPendingCollect({ panel, index });
      setShowWalletModal(true);
      return;
    }
    doCollect(panel, index);
  }, [episode, comic, walletConnected]);

  const doCollect = useCallback(async (panel: Panel, index: number) => {
    const readerNumber = (panel.momentsCollected || 0) + 1;
    const thresholds = panel.momentThresholds || { gold: 50, silver: 500 };
    let tier: 'gold' | 'silver' | 'bronze' = 'bronze';
    let maxEdition = 9999;
    if (readerNumber <= thresholds.gold) { tier = 'gold'; maxEdition = thresholds.gold; }
    else if (readerNumber <= thresholds.silver) { tier = 'silver'; maxEdition = thresholds.silver; }

    // Bronze moments cost SKR
    if (tier === 'bronze' && walletConnected) {
      const success = spendSKR(SKR_PRICES.BRONZE_MOMENT, 'Bronze moment');
      if (!success) return; // insufficient balance
    }

    collectMoment({
      id: `${episodeId}-panel-${index}`,
      panelIndex: index,
      tier,
      editionNumber: readerNumber,
      maxEdition,
      comicId,
      episodeId,
      imageSource: panel.imageSource,
    });
  }, [collectMoment, comicId, episodeId, walletConnected, isDemoMode, spendSKR]);

  const handleWalletConnect = useCallback(() => {
    connectWallet();
    setShowWalletModal(false);
    if (pendingCollect) {
      setTimeout(() => {
        doCollect(pendingCollect.panel, pendingCollect.index);
        setPendingCollect(null);
      }, 500);
    }
  }, [connectWallet, pendingCollect, doCollect]);

  const toggleUI = useCallback(() => {
    if (showUI) {
      Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
      setShowUI(false);
    } else {
      resetUITimer();
    }
  }, [showUI, resetUITimer]);

  if (!comic || !episode) {
    return (
      <View style={styles.container}>
        <Text style={{ color: '#fff', textAlign: 'center', marginTop: 100 }}>Episode not found</Text>
      </View>
    );
  }

  const progress = episode.panels.length > 0
    ? ((currentPanelIndex + 1) / episode.panels.length) * 100
    : 0;

  const epMomentCount = episode.panels.filter(p => p.isMoment).length;
  const collectedCount = episode.panels.filter((p, i) => p.isMoment && hasMoment(`${episodeId}-panel-${i}`)).length;

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Title Card */}
        <View style={styles.titleCard}>
          <Text style={styles.titleSeries}>{comic.title}</Text>
          <Text style={styles.titleEpLabel}>Episode {episode.number}</Text>
          <Text style={styles.titleEpName}>{episode.title}</Text>
          <View style={styles.titleDivider} />
          <Text style={styles.titleHint}>Scroll to read. Glowing panels are collectible.</Text>
        </View>

        {/* Panels with entrance animations */}
        {episode.panels.map((panel, index) => {
          const panelId = `${episodeId}-panel-${index}`;
          const collectors = panel.isMoment ? getCollectorCount(panelId) : 0;

          return (
            <AnimatedPanel key={panel.id} index={index}>
              <TouchableOpacity
                activeOpacity={1}
                onPress={toggleUI}
                style={styles.panelContainer}
              >
                <Image source={panel.imageSource} style={styles.panelImage} resizeMode="contain" />
                {panel.isMoment && (
                  <MomentGlow
                    tier={panel.momentTier || 'gold'}
                    visible={visibleMoments.has(index)}
                    collected={hasMoment(panelId)}
                    onCollect={() => handleCollect(panel, index)}
                    editionText={
                      ((panel.momentsCollected || 0) + 1) > (panel.momentThresholds?.silver || 500)
                        ? `#${(panel.momentsCollected || 0) + 1} \u00b7 ${formatSKR(SKR_PRICES.BRONZE_MOMENT)}`
                        : `#${(panel.momentsCollected || 0) + 1} of ${panel.momentThresholds?.gold || 50}`
                    }
                    communityCount={collectors}
                  />
                )}
              </TouchableOpacity>
            </AnimatedPanel>
          );
        })}

        {/* End Card */}
        <View style={styles.endCard}>
          <View style={styles.endDividerLine} />
          <Text style={styles.endTitle}>End of Episode {episode.number}</Text>
          <Text style={styles.endSubtitle}>{episode.title}</Text>

          {epMomentCount > 0 && (
            <View style={styles.endSummary}>
              <Text style={styles.endSummaryText}>{collectedCount}/{epMomentCount} moments collected</Text>
            </View>
          )}

          {/* Quiz CTA — the primary action */}
          {getQuizForEpisode(episodeId) && !readEpisodes.has(episodeId) ? (
            <TouchableOpacity
              style={styles.quizBtn}
              onPress={() => navigation.navigate('Quiz', {
                comicId,
                episodeId,
                episodeTitle: episode.title,
                comicTitle: comic.title,
              })}
              activeOpacity={0.85}
            >
              <Icon name="help-circle" size={18} color="#000" />
              <Text style={styles.quizBtnText}>Take Quiz to Earn SKR</Text>
            </TouchableOpacity>
          ) : readEpisodes.has(episodeId) ? (
            <View style={styles.quizPassedBadge}>
              <Icon name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.quizPassedText}>Quiz Passed +0.5 SKR</Text>
            </View>
          ) : null}

          {comic.episodes.length > episode.number && (
            <TouchableOpacity
              style={styles.nextBtn}
              onPress={() => {
                const nextEp = comic.episodes.find(e => e.number === episode.number + 1);
                if (nextEp) navigation.replace('Reader', { comicId, episodeId: nextEp.id });
              }}
            >
              <Text style={styles.nextBtnText}>Next Episode</Text>
              <Icon name="arrow-forward" size={15} color="#000" />
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.endBackBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.endBackText}>Back to Series</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.collectionLink}
            onPress={() => navigation.navigate('Collection')}
          >
            <Icon name="diamond-outline" size={14} color={colors.primary} />
            <Text style={styles.collectionLinkText}>View Collection</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Top Bar */}
      <Animated.View style={[styles.topBar, { opacity: fadeAnim }]} pointerEvents={showUI ? 'auto' : 'none'}>
        <LinearGradient
          colors={['rgba(0,0,0,0.85)', 'rgba(0,0,0,0)']}
          style={StyleSheet.absoluteFillObject}
        />
        <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
          <Icon name="close" size={20} color="#fff" />
        </TouchableOpacity>
        <View style={styles.topInfo}>
          <Text style={styles.topTitle} numberOfLines={1}>{comic.title}</Text>
          <Text style={styles.topSub}>Ep. {episode.number} \u00b7 {currentPanelIndex + 1}/{episode.panels.length}</Text>
        </View>
        <View style={{ width: 36 }} />
      </Animated.View>

      {/* Progress */}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>

      {/* SKR Toast */}
      <SKRToast toast={pendingSKRToast} onDismiss={dismissSKRToast} />

      <MomentCollectedModal moment={showMomentCollected} onDismiss={dismissMomentCollected} />
      <WalletConnectModal
        visible={showWalletModal}
        onConnect={handleWalletConnect}
        onDismiss={() => { setShowWalletModal(false); setPendingCollect(null); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },

  titleCard: {
    paddingTop: 80,
    paddingBottom: 40,
    paddingHorizontal: 32,
    alignItems: 'center',
    backgroundColor: colors.bg,
  },
  titleSeries: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: colors.textMuted,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  titleEpLabel: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: colors.primary,
    marginTop: 10,
  },
  titleEpName: {
    fontSize: 30,
    fontFamily: 'Bangers_400Regular',
    color: '#fff',
    marginTop: 6,
    letterSpacing: 1,
    textAlign: 'center',
  },
  titleDivider: {
    width: 32,
    height: 2,
    backgroundColor: colors.primary,
    marginTop: 20,
    marginBottom: 14,
    borderRadius: 1,
  },
  titleHint: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    textAlign: 'center',
  },

  panelContainer: {
    width: SCREEN_WIDTH,
    position: 'relative',
    backgroundColor: '#000',
    marginBottom: 4,
  },
  panelImage: {
    width: SCREEN_WIDTH,
    height: PANEL_HEIGHT,
  },

  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 48,
    paddingHorizontal: 16,
    paddingBottom: 16,
    zIndex: 50,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topInfo: { flex: 1, alignItems: 'center' },
  topTitle: { fontSize: 13, fontFamily: 'Inter_700Bold', color: '#fff' },
  topSub: { fontSize: 10, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 2 },

  progressBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.06)',
    zIndex: 51,
  },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 1 },

  endCard: {
    paddingVertical: 56,
    paddingHorizontal: 32,
    alignItems: 'center',
    backgroundColor: colors.bg,
  },
  endDividerLine: {
    width: 32,
    height: 2,
    backgroundColor: colors.border,
    marginBottom: 24,
  },
  endTitle: { fontSize: 20, fontFamily: 'Inter_800ExtraBold', color: '#fff' },
  endSubtitle: { fontSize: 14, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 6 },
  endSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.goldDim,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 24,
  },
  endSummaryText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: colors.gold },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 24,
    marginBottom: 12,
  },
  nextBtnText: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#000' },
  endBackBtn: { paddingHorizontal: 24, paddingVertical: 12 },
  endBackText: { fontSize: 13, fontFamily: 'Inter_400Regular', color: colors.textSecondary },
  collectionLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.primaryDim,
  },
  collectionLinkText: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: colors.primary },

  quizBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 24,
    marginBottom: 16,
  },
  quizBtnText: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#000' },
  quizPassedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.success + '15',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.success + '30',
  },
  quizPassedText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: colors.success },
});
