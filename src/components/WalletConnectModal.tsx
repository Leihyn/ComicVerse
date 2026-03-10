import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  Dimensions, ActivityIndicator,
} from 'react-native';
import { Haptics } from '../utils/haptics';
import Icon from './Icon';
import { colors } from '../utils/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  visible: boolean;
  onConnect: () => void;
  onDismiss: () => void;
}

export default function WalletConnectModal({ visible, onConnect, onDismiss }: Props) {
  const slideAnim = useRef(new Animated.Value(300)).current;
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (visible) {
      setConnecting(false);
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 65,
        friction: 11,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const handleConnect = () => {
    setConnecting(true);
    // Simulate wallet connection delay
    setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onConnect();
      setConnecting(false);
    }, 1200);
  };

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <TouchableOpacity style={styles.backdrop} onPress={onDismiss} activeOpacity={1} />
      <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.handle} />

        <Text style={styles.title}>Connect Wallet</Text>
        <Text style={styles.subtitle}>
          Connect your Solana wallet to collect Panel Moments as NFTs.
        </Text>

        {/* Wallet Options */}
        <TouchableOpacity
          style={[styles.walletOption, connecting && styles.walletOptionActive]}
          onPress={handleConnect}
          disabled={connecting}
          activeOpacity={0.8}
        >
          <View style={styles.walletIcon}>
            <Icon name="wallet" size={24} color="#AB9FF2" />
          </View>
          <View style={styles.walletInfo}>
            <Text style={styles.walletName}>Phantom</Text>
            <Text style={styles.walletDesc}>Solana Mobile Wallet</Text>
          </View>
          {connecting ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Icon name="chevron-forward" size={20} color={colors.textMuted} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.walletOption}
          onPress={handleConnect}
          disabled={connecting}
          activeOpacity={0.8}
        >
          <View style={[styles.walletIcon, { backgroundColor: '#1a2332' }]}>
            <Icon name="flash" size={24} color="#19FB9B" />
          </View>
          <View style={styles.walletInfo}>
            <Text style={styles.walletName}>Solflare</Text>
            <Text style={styles.walletDesc}>Mobile & Extension</Text>
          </View>
          <Icon name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        {/* Info */}
        <View style={styles.infoBox}>
          <Icon name="shield-checkmark" size={16} color={colors.success} />
          <Text style={styles.infoText}>
            Connect to collect Panel Moments, tip creators in SKR, and unlock Fast Pass episodes. We never sign without your approval.
          </Text>
        </View>

        <TouchableOpacity style={styles.skipBtn} onPress={onDismiss}>
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 90,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  sheet: {
    backgroundColor: colors.bgCard,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Inter_800ExtraBold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 24,
  },

  walletOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.bgElevated,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  walletOptionActive: {
    borderColor: colors.primary + '60',
    backgroundColor: colors.primary + '10',
  },
  walletIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#1a1030',
    justifyContent: 'center',
    alignItems: 'center',
  },
  walletInfo: { flex: 1 },
  walletName: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
  },
  walletDesc: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    marginTop: 2,
  },

  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    padding: 14,
    borderRadius: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.15)',
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
    lineHeight: 18,
  },

  skipBtn: {
    alignSelf: 'center',
    paddingVertical: 14,
    marginTop: 8,
  },
  skipText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
  },
});
