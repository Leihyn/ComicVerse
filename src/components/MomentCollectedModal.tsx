import React, { useEffect, useRef } from 'react';
import {
  View, Text, Animated, StyleSheet, TouchableOpacity,
  Dimensions, Image,
} from 'react-native';
import { Haptics } from '../utils/haptics';
import { PanelMoment } from '../types';
import { tierColors, colors } from '../utils/colors';
import { formatSKR, SKR_PRICES } from '../utils/skr';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  moment: PanelMoment | null;
  onDismiss: () => void;
}

export default function MomentCollectedModal({ moment, onDismiss }: Props) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (moment) {
      // Fire haptic based on tier
      const hapticMap = {
        gold: Haptics.ImpactFeedbackStyle.Heavy,
        silver: Haptics.ImpactFeedbackStyle.Medium,
        bronze: Haptics.ImpactFeedbackStyle.Light,
      };
      Haptics.impactAsync(hapticMap[moment.tier]).catch(() => {});

      scaleAnim.setValue(0);
      glowAnim.setValue(0);
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(glowAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
            Animated.timing(glowAnim, { toValue: 0, duration: 1000, useNativeDriver: true }),
          ])
        ),
      ]).start();
    }
  }, [moment]);

  if (!moment) return null;

  const tc = tierColors[moment.tier];

  return (
    <View style={styles.overlay}>
      <TouchableOpacity style={styles.backdrop} onPress={onDismiss} activeOpacity={1} />
      <Animated.View style={[styles.modal, { transform: [{ scale: scaleAnim }] }]}>
        <Animated.View
          style={[
            styles.glowRing,
            {
              borderColor: tc.border,
              shadowColor: tc.border,
              opacity: glowAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.2, 0.8],
              }),
            },
          ]}
        />

        <View style={[styles.tierBadge, { backgroundColor: tc.bg, borderColor: tc.border + '60' }]}>
          <Text style={styles.tierIcon}>
            {moment.tier === 'gold' ? '★' : moment.tier === 'silver' ? '◆' : '●'}
          </Text>
          <Text style={[styles.tierText, { color: tc.text }]}>
            {moment.tier.toUpperCase()} MOMENT
          </Text>
        </View>

        <Text style={styles.title}>Collected!</Text>

        <View style={[styles.panelFrame, { borderColor: tc.border + '50' }]}>
          <Image source={moment.imageSource} style={styles.panelImage} resizeMode="cover" />
        </View>

        <Text style={[styles.edition, { color: tc.text }]}>
          Edition #{moment.editionNumber}
        </Text>
        <Text style={styles.editionOf}>of {moment.maxEdition}</Text>
        <Text style={styles.subtitle}>
          {moment.tier === 'gold'
            ? 'One of the first 50 readers'
            : moment.tier === 'silver'
            ? 'Early reader edition'
            : 'Collected moment'}
        </Text>

        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Royalty</Text>
            <Text style={[styles.infoValue, { color: colors.success }]}>10%</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Cost</Text>
            <Text style={[styles.infoValue, { color: colors.solana }]}>
              {moment.tier === 'bronze' ? formatSKR(SKR_PRICES.BRONZE_MOMENT) : 'Free'}
            </Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Chain</Text>
            <Text style={[styles.infoValue, { color: colors.solana }]}>Solana</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.doneBtn} onPress={onDismiss}>
          <Text style={styles.doneBtnText}>Continue Reading</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.88)',
  },
  modal: {
    width: SCREEN_WIDTH * 0.82,
    backgroundColor: colors.bgCard,
    borderRadius: 22,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  glowRing: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: 24,
    borderWidth: 1.5,
    shadowOpacity: 1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 15,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
    marginBottom: 12,
  },
  tierIcon: { fontSize: 12, color: '#FDE68A' },
  tierText: { fontSize: 10, fontFamily: 'Inter_800ExtraBold', letterSpacing: 2 },
  title: {
    fontSize: 24,
    fontFamily: 'Bangers_400Regular',
    color: '#fff',
    letterSpacing: 1,
    marginBottom: 16,
  },
  panelFrame: {
    width: 100,
    height: 140,
    borderRadius: 12,
    borderWidth: 1.5,
    overflow: 'hidden',
    marginBottom: 14,
  },
  panelImage: { width: '100%', height: '100%' },
  edition: { fontSize: 20, fontFamily: 'Inter_800ExtraBold' },
  editionOf: { fontSize: 12, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginTop: 2 },
  subtitle: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 18,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: colors.bgElevated,
    borderRadius: 12,
    padding: 14,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoItem: { flex: 1, alignItems: 'center' },
  infoDivider: { width: 1, height: 24, backgroundColor: colors.border },
  infoLabel: { fontSize: 9, fontFamily: 'Inter_400Regular', color: colors.textMuted, marginBottom: 3 },
  infoValue: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  doneBtn: {
    backgroundColor: '#fff',
    paddingHorizontal: 32,
    paddingVertical: 13,
    borderRadius: 24,
    width: '100%',
    alignItems: 'center',
  },
  doneBtnText: { color: '#000', fontSize: 14, fontFamily: 'Inter_700Bold' },
});
