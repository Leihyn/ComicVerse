import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { colors } from '../utils/colors';
import { formatSKR } from '../utils/skr';

interface Props {
  toast: { amount: number; reason: string; multiplier: number; isFirst: boolean } | null;
  onDismiss: () => void;
}

export default function SKRToast({ toast, onDismiss }: Props) {
  const slideAnim = useRef(new Animated.Value(-80)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!toast) return;

    Animated.parallel([
      Animated.spring(slideAnim, { toValue: 60, useNativeDriver: true, tension: 80, friction: 10 }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: -80, duration: 300, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start(() => onDismiss());
    }, toast.isFirst ? 4000 : 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;

  const multiplierText = toast.multiplier > 1 ? ` \u00b7 ${toast.multiplier}x streak` : '';

  return (
    <Animated.View
      style={[
        styles.container,
        toast.isFirst && styles.containerFirst,
        { transform: [{ translateY: slideAnim }], opacity: opacityAnim },
      ]}
    >
      <View style={styles.content}>
        {toast.isFirst ? (
          <>
            <Text style={styles.firstLabel}>You earned your first SKR!</Text>
            <Text style={styles.amount}>+{formatSKR(toast.amount)}</Text>
          </>
        ) : (
          <Text style={styles.text}>
            +{formatSKR(toast.amount)} earned!{multiplierText}
          </Text>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    zIndex: 100,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: 'rgba(167, 139, 250, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.5)',
  },
  containerFirst: {
    backgroundColor: 'rgba(167, 139, 250, 0.95)',
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
  },
  text: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
  },
  firstLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  amount: {
    fontSize: 20,
    fontFamily: 'Inter_800ExtraBold',
    color: '#fff',
  },
});
