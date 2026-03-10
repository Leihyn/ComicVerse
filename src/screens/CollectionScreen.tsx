import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Dimensions, StatusBar, Image, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '../components/Icon';
import { useApp } from '../context/AppContext';
import { colors, tierColors } from '../utils/colors';
import { PanelMoment } from '../types';
import { getCollectorCount } from '../data/communityPulse';
import { formatSKR } from '../utils/skr';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_SIZE = (SCREEN_WIDTH - 52) / 2;

function MomentCard({ moment, onUpgrade }: { moment: PanelMoment; onUpgrade: () => void }) {
  const tc = tierColors[moment.tier];
  const comicName = moment.comicId.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const collectors = getCollectorCount(moment.id) || Math.floor(Math.random() * 50) + 5;

  return (
    <View style={[styles.momentCard, { borderColor: tc.border + '20' }]}>
      <View style={styles.momentPreview}>
        <Image source={moment.imageSource} style={styles.momentImage} resizeMode="cover" />
        <LinearGradient
          colors={['transparent', 'rgba(13,13,20,0.9)']}
          style={styles.momentGradient}
        />
        <View style={[styles.tierTag, { backgroundColor: tc.bg, borderColor: tc.border + '60' }]}>
          <Text style={[styles.tierTagText, { color: tc.text }]}>
            {moment.tier === 'gold' ? '\u2605' : moment.tier === 'silver' ? '\u25c6' : '\u25cf'}{' '}
            {moment.tier.toUpperCase()}
          </Text>
        </View>
        <View style={styles.momentEditionOverlay}>
          <Text style={[styles.momentEditionBig, { color: tc.text }]}>#{moment.editionNumber}</Text>
        </View>
      </View>
      <View style={styles.momentInfo}>
        <Text style={styles.momentComic} numberOfLines={1}>{comicName}</Text>
        <Text style={styles.momentPanel}>Panel {moment.panelIndex + 1}</Text>
        <Text style={styles.momentCommunity}>You + {collectors} others</Text>
        {moment.tier === 'bronze' && (
          <TouchableOpacity style={styles.upgradeBtn} onPress={onUpgrade} activeOpacity={0.8}>
            <Icon name="arrow-up-circle" size={12} color={colors.solana} />
            <Text style={styles.upgradeBtnText}>Upgrade · 5 SKR</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function CollectionScreen({ navigation }: any) {
  const { moments, upgradeMoment, skrBalance } = useApp();
  const [upgradeTarget, setUpgradeTarget] = useState<string | null>(null);

  const goldCount = moments.filter(m => m.tier === 'gold').length;
  const silverCount = moments.filter(m => m.tier === 'silver').length;
  const bronzeCount = moments.filter(m => m.tier === 'bronze').length;

  const byComic = moments.reduce<Record<string, PanelMoment[]>>((acc, m) => {
    if (!acc[m.comicId]) acc[m.comicId] = [];
    acc[m.comicId].push(m);
    return acc;
  }, {});

  const handleUpgrade = (momentId: string) => {
    setUpgradeTarget(momentId);
  };

  const confirmUpgrade = () => {
    if (upgradeTarget) {
      upgradeMoment(upgradeTarget);
      setUpgradeTarget(null);
    }
  };

  const targetMoment = upgradeTarget ? moments.find(m => m.id === upgradeTarget) : null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Collection</Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statPill}>
            <Text style={styles.statPillNum}>{moments.length}</Text>
            <Text style={styles.statPillLabel}>Total</Text>
          </View>
          <View style={[styles.statPill, { borderColor: colors.gold + '25' }]}>
            <Text style={[styles.statPillNum, { color: colors.gold }]}>{goldCount}</Text>
            <Text style={styles.statPillLabel}>Gold</Text>
          </View>
          <View style={[styles.statPill, { borderColor: colors.silver + '25' }]}>
            <Text style={[styles.statPillNum, { color: colors.silver }]}>{silverCount}</Text>
            <Text style={styles.statPillLabel}>Silver</Text>
          </View>
          <View style={[styles.statPill, { borderColor: colors.bronze + '25' }]}>
            <Text style={[styles.statPillNum, { color: colors.bronze }]}>{bronzeCount}</Text>
            <Text style={styles.statPillLabel}>Bronze</Text>
          </View>
        </View>

        {/* Moments */}
        {moments.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Icon name="diamond-outline" size={40} color={colors.borderLight} />
            </View>
            <Text style={styles.emptyTitle}>No moments yet</Text>
            <Text style={styles.emptyDesc}>
              Collect glowing panels while reading
            </Text>
            <TouchableOpacity
              style={styles.browseBtn}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.browseBtnText}>Browse Comics</Text>
            </TouchableOpacity>
          </View>
        ) : (
          Object.entries(byComic).map(([comicId, comicMoments]) => {
            const name = comicId.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
            return (
              <View key={comicId}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionLabel}>{name.toUpperCase()}</Text>
                  <View style={styles.sectionLine} />
                  <Text style={styles.sectionCount}>{comicMoments.length}</Text>
                </View>
                <View style={styles.grid}>
                  {comicMoments.map(m => (
                    <MomentCard key={m.id} moment={m} onUpgrade={() => handleUpgrade(m.id)} />
                  ))}
                </View>
              </View>
            );
          })
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Upgrade Modal */}
      <Modal visible={!!upgradeTarget} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Upgrade Moment</Text>

            {targetMoment && (
              <View style={styles.upgradePreview}>
                <View style={styles.upgradeFrom}>
                  <View style={[styles.upgradeBadge, { backgroundColor: tierColors.bronze.bg, borderColor: tierColors.bronze.border }]}>
                    <Text style={{ color: tierColors.bronze.text, fontSize: 10, fontFamily: 'Inter_800ExtraBold' }}>{'\u25cf'} BRONZE</Text>
                  </View>
                  <Text style={styles.upgradeEdition}>#{targetMoment.editionNumber}</Text>
                </View>
                <Icon name="arrow-forward" size={20} color={colors.textMuted} />
                <View style={styles.upgradeTo}>
                  <View style={[styles.upgradeBadge, { backgroundColor: tierColors.silver.bg, borderColor: tierColors.silver.border }]}>
                    <Text style={{ color: tierColors.silver.text, fontSize: 10, fontFamily: 'Inter_800ExtraBold' }}>{'\u25c6'} SILVER</Text>
                  </View>
                  <Text style={styles.upgradeEdition}>#{targetMoment.editionNumber}</Text>
                </View>
              </View>
            )}

            <Text style={styles.upgradeNote}>
              Cosmetic upgrade. Edition number and rarity stay the same.
            </Text>

            <View style={styles.upgradeInfo}>
              <View style={{ flex: 1, alignItems: 'center' }}>
                <Text style={styles.upgradeInfoLabel}>Cost</Text>
                <Text style={styles.upgradeInfoValue}>{formatSKR(5_000_000)}</Text>
              </View>
              <View style={{ width: 1, height: 30, backgroundColor: colors.border }} />
              <View style={{ flex: 1, alignItems: 'center' }}>
                <Text style={styles.upgradeInfoLabel}>Balance</Text>
                <Text style={[styles.upgradeInfoValue, { color: skrBalance >= 5_000_000 ? colors.success : colors.danger }]}>
                  {formatSKR(skrBalance)}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.upgradeConfirmBtn, skrBalance < 5_000_000 && { backgroundColor: colors.bgElevated }]}
              onPress={confirmUpgrade}
              disabled={skrBalance < 5_000_000}
            >
              <Text style={[styles.upgradeConfirmText, skrBalance < 5_000_000 && { color: colors.textMuted }]}>
                {skrBalance >= 5_000_000 ? 'Upgrade for 5 SKR' : 'Insufficient SKR'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.modalCancel} onPress={() => setUpgradeTarget(null)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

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
          <TouchableOpacity style={styles.navTab}>
            <Icon name="diamond" size={21} color={colors.primary} />
            <Text style={[styles.navText, { color: colors.primary }]}>Collection</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navTab} onPress={() => navigation.navigate('Profile')}>
            <Icon name="person-outline" size={21} color={colors.textMuted} />
            <Text style={styles.navText}>Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  header: {
    alignItems: 'center',
    paddingTop: 54,
    paddingBottom: 14,
  },
  title: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
    letterSpacing: 0.5,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    marginTop: 8,
  },
  statPill: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statPillNum: { fontSize: 20, fontFamily: 'Inter_800ExtraBold', color: '#fff' },
  statPillLabel: { fontSize: 9, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 2 },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 28,
    marginBottom: 14,
    gap: 10,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    color: colors.textMuted,
    letterSpacing: 2,
  },
  sectionLine: { flex: 1, height: 1, backgroundColor: colors.border },
  sectionCount: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    color: colors.textMuted,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 20,
  },

  momentCard: {
    width: CARD_SIZE,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
  },
  momentPreview: {
    height: CARD_SIZE * 1.05,
    overflow: 'hidden',
    position: 'relative',
  },
  momentImage: { width: '100%', height: '100%' },
  momentGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%' },
  tierTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  tierTagText: { fontSize: 8, fontFamily: 'Inter_800ExtraBold', letterSpacing: 0.5 },
  momentEditionOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 10,
  },
  momentEditionBig: { fontSize: 22, fontFamily: 'Inter_800ExtraBold' },

  momentInfo: { padding: 10 },
  momentComic: { fontSize: 12, fontFamily: 'Inter_700Bold', color: '#fff' },
  momentPanel: { fontSize: 10, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 2 },
  momentCommunity: {
    fontSize: 9,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
    marginTop: 3,
  },
  upgradeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
    paddingVertical: 5,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(167, 139, 250, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.2)',
    alignSelf: 'flex-start',
  },
  upgradeBtnText: { fontSize: 9, fontFamily: 'Inter_600SemiBold', color: colors.solana },

  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.bgCard,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20,
  },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_800ExtraBold', color: '#fff' },
  emptyDesc: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 24,
  },
  browseBtn: {
    backgroundColor: '#fff',
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 24,
  },
  browseBtnText: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#000' },

  // Upgrade Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalSheet: {
    backgroundColor: colors.bgCard,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderLight,
    marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontFamily: 'Inter_800ExtraBold', color: '#fff' },
  upgradePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 24,
  },
  upgradeFrom: { alignItems: 'center', gap: 8 },
  upgradeTo: { alignItems: 'center', gap: 8 },
  upgradeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  upgradeEdition: { fontSize: 18, fontFamily: 'Inter_800ExtraBold', color: '#fff' },
  upgradeNote: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 16,
  },
  upgradeInfo: {
    flexDirection: 'row',
    backgroundColor: colors.bg,
    borderRadius: 14,
    padding: 16,
    marginTop: 20,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  upgradeInfoLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.textMuted },
  upgradeInfoValue: { fontSize: 18, fontFamily: 'Inter_800ExtraBold', color: colors.solana, marginTop: 4 },
  upgradeConfirmBtn: {
    backgroundColor: '#fff',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 20,
    alignItems: 'center',
  },
  upgradeConfirmText: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#000' },
  modalCancel: { paddingVertical: 16 },
  modalCancelText: { fontSize: 14, fontFamily: 'Inter_400Regular', color: colors.textSecondary },

  // Bottom Nav — 3 tabs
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
