import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar, Image, ImageBackground, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '../components/Icon';
import { useApp } from '../context/AppContext';
import { colors } from '../utils/colors';
import TipModal from '../components/TipModal';
import FastPassModal from '../components/FastPassModal';
import { formatSKR } from '../utils/skr';
import { weeklyReaders, getMostCollectedPanel } from '../data/communityPulse';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ComicDetailScreen({ route, navigation }: any) {
  const { comicId } = route.params;
  const {
    getComic, readEpisodes, moments, walletConnected, connectWallet,
    skrBalance, tipCreator, buyFastPass, skrBalanceFormatted, fastPassEpisodes,
  } = useApp();
  const comic = getComic(comicId);
  const [showTipModal, setShowTipModal] = useState(false);
  const [fastPassEp, setFastPassEp] = useState<{ id: string; title: string } | null>(null);

  if (!comic) return null;

  const comicMoments = moments.filter(m => m.comicId === comicId);
  const readers = weeklyReaders[comicId] || 0;

  // Find most collected panel for community pulse
  const firstEpPrefix = comic.episodes[0]?.id;
  const mostCollectedId = firstEpPrefix ? getMostCollectedPanel(firstEpPrefix) : null;
  const mostCollectedPanel = mostCollectedId
    ? parseInt(mostCollectedId.split('-panel-')[1] || '0', 10) + 1
    : null;

  // Only lock the finale (last episode if multi-episode)
  const isFinale = (epIndex: number) =>
    comic.episodes.length > 1 && epIndex === comic.episodes.length - 1;

  const isEpisodeLocked = (epId: string, epIndex: number) =>
    isFinale(epIndex) && !fastPassEpisodes.has(epId) && !readEpisodes.has(epId);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Cover Hero */}
        <ImageBackground source={comic.coverImage} style={styles.hero} resizeMode="cover">
          <LinearGradient
            colors={['rgba(6,6,9,0.2)', 'rgba(6,6,9,0.0)', 'rgba(6,6,9,0.8)', colors.bg]}
            locations={[0, 0.25, 0.65, 1]}
            style={StyleSheet.absoluteFillObject}
          />
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Icon name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={styles.heroBottom}>
            <View style={styles.genrePill}>
              <Text style={styles.genreText}>{comic.genre}</Text>
            </View>
            <Text style={styles.heroTitle}>{comic.title}</Text>
            <Text style={styles.heroCreator}>by {comic.creator}</Text>
          </View>
        </ImageBackground>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{comic.totalReaders.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Readers</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>{comic.episodes.length}</Text>
            <Text style={styles.statLabel}>Episodes</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={[styles.statNum, { color: colors.gold }]}>{comic.panelMomentCount}</Text>
            <Text style={styles.statLabel}>Moments</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={[styles.statNum, { color: colors.success }]}>{comicMoments.length}</Text>
            <Text style={styles.statLabel}>Collected</Text>
          </View>
        </View>

        {/* Community Pulse */}
        <View style={styles.communityPulse}>
          <Text style={styles.communityText}>{readers} readers this week</Text>
          {mostCollectedPanel && (
            <Text style={styles.communityHighlight}>Most collected: Panel {mostCollectedPanel}</Text>
          )}
        </View>

        {/* Description */}
        <Text style={styles.description}>{comic.description}</Text>

        {/* Read CTA */}
        <TouchableOpacity
          style={styles.readBtn}
          onPress={() => {
            const firstUnread = comic.episodes.find((e, i) => !readEpisodes.has(e.id) && !isEpisodeLocked(e.id, i));
            const ep = firstUnread || comic.episodes[0];
            navigation.navigate('Reader', { comicId, episodeId: ep.id });
          }}
        >
          <Icon name="play" size={16} color="#000" />
          <Text style={styles.readBtnText}>
            {readEpisodes.has(comic.episodes[0]?.id) ? 'Continue Reading' : 'Start Reading'}
          </Text>
        </TouchableOpacity>

        {/* Creator Section */}
        <View style={styles.creatorSection}>
          <View style={styles.creatorRow}>
            <View style={styles.creatorAvatar}>
              <Icon name="person" size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.creatorName}>{comic.creator}</Text>
              <Text style={styles.creatorEarned}>Earned 142 SKR from readers</Text>
            </View>
            <TouchableOpacity style={styles.followBtn} activeOpacity={0.85}>
              <Text style={styles.followBtnText}>Follow</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.tipBtn}
            onPress={() => {
              if (!walletConnected) { connectWallet(); return; }
              setShowTipModal(true);
            }}
            activeOpacity={0.85}
          >
            <Icon name="heart" size={14} color={colors.solana} />
            <Text style={styles.tipBtnText}>Tip Creator</Text>
          </TouchableOpacity>
        </View>

        {/* Episodes */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>EPISODES</Text>
          <View style={styles.sectionLine} />
        </View>
        {comic.episodes.map((episode, epIndex) => {
          const isRead = readEpisodes.has(episode.id);
          const episodeMomentPanels = episode.panels.filter(p => p.isMoment).length;
          const collectedInEp = moments.filter(m => m.episodeId === episode.id).length;
          const isNew = Date.now() - episode.releasedAt < 86400000 * 3;
          const locked = isEpisodeLocked(episode.id, epIndex);

          return (
            <TouchableOpacity
              key={episode.id}
              style={[styles.episodeCard, locked && styles.episodeCardLocked]}
              onPress={() => {
                if (locked) {
                  if (!walletConnected) { connectWallet(); return; }
                  setFastPassEp({ id: episode.id, title: `Ep ${episode.number} \u00b7 ${episode.title}` });
                } else {
                  navigation.navigate('Reader', { comicId, episodeId: episode.id });
                }
              }}
              activeOpacity={0.85}
            >
              <View style={styles.epLeft}>
                {locked ? (
                  <View style={[styles.epNumCircle, styles.epNumLocked]}>
                    <Icon name="lock-closed" size={14} color={colors.solana} />
                  </View>
                ) : (
                  <View style={[styles.epNumCircle, isRead && styles.epNumRead]}>
                    {isRead ? (
                      <Icon name="checkmark" size={14} color={colors.success} />
                    ) : (
                      <Text style={styles.epNum}>{episode.number}</Text>
                    )}
                  </View>
                )}
              </View>

              <View style={styles.epContent}>
                <View style={styles.epTitleRow}>
                  <Text style={[styles.epTitle, isRead && { color: colors.textSecondary }]}>
                    {episode.title}
                  </Text>
                  {isNew && !locked && (
                    <View style={styles.newPill}>
                      <Text style={styles.newPillText}>NEW</Text>
                    </View>
                  )}
                </View>
                {locked ? (
                  <View style={styles.lockRow}>
                    <Text style={styles.lockText}>{formatSKR(2_000_000)} to unlock</Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.epMeta}>
                      {episode.panels.length} panels \u00b7 {episode.readCount.toLocaleString()} reads
                    </Text>
                    {episodeMomentPanels > 0 && (
                      <View style={styles.epMomentsRow}>
                        <Text style={styles.epMomentsStar}>{'\u2605'}</Text>
                        <Text style={styles.epMomentsText}>
                          {collectedInEp}/{episodeMomentPanels} moments
                        </Text>
                      </View>
                    )}
                  </>
                )}
              </View>

              <Icon
                name={locked ? 'lock-closed' : 'chevron-forward'}
                size={18}
                color={locked ? colors.solana : colors.textMuted}
              />
            </TouchableOpacity>
          );
        })}

        <View style={{ height: 40 }} />
      </ScrollView>

      <TipModal
        visible={showTipModal}
        creatorName={comic.creator}
        skrBalance={skrBalance}
        onTip={async (amount) => {
          const creatorAddr = 'CVrs7kM2AwCatT5rEZzK9mfVbXgbahHLGpCPyfTRPzjk';
          return tipCreator(creatorAddr, amount);
        }}
        onDismiss={() => setShowTipModal(false)}
      />

      {fastPassEp && (
        <FastPassModal
          visible={!!fastPassEp}
          episodeTitle={fastPassEp.title}
          skrBalance={skrBalance}
          onUnlock={async () => {
            const success = await buyFastPass(fastPassEp.id);
            if (success) setFastPassEp(null);
          }}
          onDismiss={() => setFastPassEp(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  hero: {
    width: SCREEN_WIDTH,
    height: 360,
    justifyContent: 'space-between',
  },
  backBtn: {
    marginTop: 52,
    marginLeft: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(13,13,20,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  heroBottom: { padding: 20, zIndex: 2 },
  genrePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(167, 139, 250, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
  },
  genreText: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    color: colors.primary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  heroTitle: {
    fontSize: 32,
    fontFamily: 'Bangers_400Regular',
    color: '#fff',
    letterSpacing: 1,
  },
  heroCreator: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    marginTop: 4,
  },

  statsCard: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: -12,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 5,
  },
  stat: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 18, fontFamily: 'Inter_800ExtraBold', color: colors.text },
  statLabel: { fontSize: 10, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: colors.border },

  communityPulse: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    marginTop: 16,
  },
  communityText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
  },
  communityHighlight: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: colors.gold,
  },

  description: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
    color: colors.textSecondary,
    paddingHorizontal: 20,
    marginTop: 12,
  },

  readBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 14,
  },
  readBtnText: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#000' },

  // Creator Section
  creatorSection: {
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  creatorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryDim,
    justifyContent: 'center',
    alignItems: 'center',
  },
  creatorName: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#fff' },
  creatorEarned: { fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 2 },
  followBtn: {
    backgroundColor: colors.primary + '15',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  followBtnText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    color: colors.primary,
  },
  tipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(167, 139, 250, 0.1)',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.2)',
  },
  tipBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: colors.solana },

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

  episodeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 8,
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 12,
  },
  episodeCardLocked: {
    borderColor: 'rgba(167, 139, 250, 0.2)',
  },
  epLeft: { alignItems: 'center' },
  epNumCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgElevated,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  epNumRead: { borderColor: 'rgba(0, 230, 138, 0.25)' },
  epNumLocked: { borderColor: 'rgba(167, 139, 250, 0.3)', backgroundColor: 'rgba(167, 139, 250, 0.08)' },
  epNum: { fontSize: 15, fontFamily: 'Bangers_400Regular', color: colors.primary },
  epContent: { flex: 1 },
  epTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  epTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', color: colors.text },
  newPill: {
    backgroundColor: 'rgba(255, 77, 106, 0.15)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  newPillText: {
    fontSize: 8,
    fontFamily: 'Inter_800ExtraBold',
    color: colors.danger,
    letterSpacing: 0.5,
  },
  lockRow: { marginTop: 4 },
  lockText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: colors.solana,
  },
  epMeta: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    marginTop: 3,
  },
  epMomentsRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  epMomentsStar: { fontSize: 11, color: colors.gold },
  epMomentsText: { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: colors.gold },
});
