import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { tierColors, colors } from '../utils/colors';

interface MomentGlowProps {
  tier: 'gold' | 'silver' | 'bronze';
  visible: boolean;
  onCollect: () => void;
  collected: boolean;
  editionText: string;
  communityCount?: number;
}

export default function MomentGlow({ tier, visible, onCollect, collected, editionText, communityCount }: MomentGlowProps) {
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible && !collected) {
      // Fade in
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();

      // Pulse glow
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0,
            duration: 1200,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [visible, collected]);

  if (!visible) return null;

  const tc = tierColors[tier];

  if (collected) {
    return (
      <View style={[styles.container, styles.collected]}>
        <View style={[styles.badge, { backgroundColor: tc.bg, borderColor: tc.border }]}>
          <Text style={[styles.badgeText, { color: tc.text }]}>Collected</Text>
        </View>
      </View>
    );
  }

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <Animated.View
        style={[
          styles.glowBorder,
          {
            borderColor: tc.border,
            shadowColor: tc.border,
            opacity: pulseAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.5, 1],
            }),
            shadowRadius: pulseAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [8, 20],
            }),
          },
        ]}
      />
      <TouchableOpacity
        style={[styles.collectButton, { backgroundColor: tc.bg, borderColor: tc.border }]}
        onPress={onCollect}
        activeOpacity={0.8}
      >
        <Text style={[styles.collectIcon]}>
          {tier === 'gold' ? '★' : tier === 'silver' ? '◆' : '●'}
        </Text>
        <Text style={[styles.collectText, { color: tc.text }]}>
          Collect {tier.charAt(0).toUpperCase() + tier.slice(1)} Moment
        </Text>
        <Text style={[styles.editionText, { color: tc.text }]}>{editionText}</Text>
      </TouchableOpacity>
      {communityCount != null && communityCount > 0 && (
        <Text style={styles.communityText}>
          {communityCount >= 200 ? '\ud83d\udd25 ' : ''}{communityCount}+ collected
        </Text>
      )}
      {communityCount != null && communityCount === 0 && (
        <Text style={styles.communityText}>Be first!</Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingBottom: 16,
    zIndex: 10,
  },
  collected: {
    bottom: 8,
    right: 8,
    left: 'auto' as any,
  },
  glowBorder: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderWidth: 2,
    borderRadius: 12,
    shadowOpacity: 1,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  collectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1.5,
    gap: 8,
  },
  collectIcon: {
    fontSize: 18,
    color: '#FDE68A',
  },
  collectText: {
    fontSize: 14,
    fontWeight: '700',
  },
  editionText: {
    fontSize: 12,
    opacity: 0.8,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  communityText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 6,
    fontWeight: '500',
  },
});
