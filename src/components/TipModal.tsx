import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  Dimensions, ActivityIndicator,
} from 'react-native';
import { Haptics } from '../utils/haptics';
import Icon from './Icon';
import { colors } from '../utils/colors';
import { formatSKR, SKR_PRICES } from '../utils/skr';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  visible: boolean;
  creatorName: string;
  skrBalance: number;
  onTip: (amount: number) => Promise<boolean>;
  onDismiss: () => void;
}

const TIP_OPTIONS = [
  { label: 'Small', amount: SKR_PRICES.TIP_SMALL, icon: '☕' },
  { label: 'Medium', amount: SKR_PRICES.TIP_MEDIUM, icon: '🎨' },
  { label: 'Large', amount: SKR_PRICES.TIP_LARGE, icon: '⭐' },
];

export default function TipModal({ visible, creatorName, skrBalance, onTip, onDismiss }: Props) {
  const slideAnim = useRef(new Animated.Value(300)).current;
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (visible) {
      setSelectedAmount(null);
      setSending(false);
      setSent(false);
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

  const handleSend = async () => {
    if (!selectedAmount) return;
    setSending(true);
    const success = await onTip(selectedAmount);
    setSending(false);
    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setSent(true);
      setTimeout(onDismiss, 1500);
    }
  };

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <TouchableOpacity style={styles.backdrop} onPress={onDismiss} activeOpacity={1} />
      <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.handle} />

        {sent ? (
          <View style={styles.sentState}>
            <View style={styles.sentIcon}>
              <Icon name="checkmark-circle" size={48} color={colors.success} />
            </View>
            <Text style={styles.sentTitle}>Tip Sent!</Text>
            <Text style={styles.sentSub}>
              {formatSKR(selectedAmount!)} sent to {creatorName}
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.title}>Tip {creatorName}</Text>
            <Text style={styles.subtitle}>
              Support the creator with SKR tokens
            </Text>

            <View style={styles.balanceRow}>
              <Text style={styles.balanceLabel}>Your Balance</Text>
              <Text style={styles.balanceValue}>{formatSKR(skrBalance)}</Text>
            </View>

            <View style={styles.optionsRow}>
              {TIP_OPTIONS.map(opt => {
                const isSelected = selectedAmount === opt.amount;
                const canAfford = skrBalance >= opt.amount;
                return (
                  <TouchableOpacity
                    key={opt.amount}
                    style={[
                      styles.optionCard,
                      isSelected && styles.optionSelected,
                      !canAfford && styles.optionDisabled,
                    ]}
                    onPress={() => canAfford && setSelectedAmount(opt.amount)}
                    activeOpacity={canAfford ? 0.8 : 1}
                  >
                    <Text style={styles.optionIcon}>{opt.icon}</Text>
                    <Text style={[styles.optionLabel, isSelected && { color: colors.primary }]}>
                      {opt.label}
                    </Text>
                    <Text style={[styles.optionAmount, isSelected && { color: '#fff' }]}>
                      {formatSKR(opt.amount)}
                    </Text>
                    {!canAfford && (
                      <Text style={styles.optionInsufficient}>Insufficient</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[styles.sendBtn, !selectedAmount && styles.sendBtnDisabled]}
              onPress={handleSend}
              disabled={!selectedAmount || sending}
              activeOpacity={0.85}
            >
              {sending ? (
                <ActivityIndicator size="small" color="#000" />
              ) : (
                <>
                  <Icon name="paper-plane" size={16} color={selectedAmount ? '#000' : colors.textMuted} />
                  <Text style={[styles.sendBtnText, !selectedAmount && { color: colors.textMuted }]}>
                    {selectedAmount ? `Send ${formatSKR(selectedAmount)}` : 'Select amount'}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.infoBox}>
              <Icon name="flash" size={14} color={colors.solana} />
              <Text style={styles.infoText}>
                Tips are sent as SPL token transfers on Solana. 100% goes to the creator.
              </Text>
            </View>
          </>
        )}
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
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
    marginBottom: 20,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.bgElevated,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 18,
  },
  balanceLabel: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
  },
  balanceValue: {
    fontSize: 16,
    fontFamily: 'Inter_800ExtraBold',
    color: colors.solana,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  optionCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.bgElevated,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    gap: 6,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryDim,
  },
  optionDisabled: {
    opacity: 0.4,
  },
  optionIcon: { fontSize: 22 },
  optionLabel: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    color: colors.textSecondary,
  },
  optionAmount: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: colors.textMuted,
  },
  optionInsufficient: {
    fontSize: 9,
    fontFamily: 'Inter_400Regular',
    color: colors.danger,
    marginTop: 2,
  },
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 24,
    marginBottom: 14,
  },
  sendBtnDisabled: {
    backgroundColor: colors.bgElevated,
  },
  sendBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    color: '#000',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: 'rgba(167, 139, 250, 0.08)',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.15)',
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
    lineHeight: 18,
  },
  sentState: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  sentIcon: { marginBottom: 14 },
  sentTitle: {
    fontSize: 24,
    fontFamily: 'Inter_800ExtraBold',
    color: '#fff',
    marginBottom: 6,
  },
  sentSub: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
  },
});
