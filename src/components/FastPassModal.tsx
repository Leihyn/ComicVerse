import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Modal,
} from 'react-native';
import { Haptics } from '../utils/haptics';
import Icon from './Icon';
import { colors } from '../utils/colors';
import { formatSKR, SKR_PRICES } from '../utils/skr';

interface Props {
  visible: boolean;
  episodeTitle: string;
  skrBalance: number;
  onUnlock: () => void;
  onDismiss: () => void;
}

export default function FastPassModal({ visible, episodeTitle, skrBalance, onUnlock, onDismiss }: Props) {
  const cost = SKR_PRICES.FAST_PASS;
  const canAfford = skrBalance >= cost;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.lockIcon}>
            <Icon name="lock-closed" size={28} color={colors.solana} />
          </View>

          <Text style={styles.title}>Unlock Episode</Text>
          <Text style={styles.episodeName}>{episodeTitle}</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Cost</Text>
              <Text style={styles.infoValue}>{formatSKR(cost)}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Your Balance</Text>
              <Text style={[styles.infoValue, { color: canAfford ? colors.success : colors.danger }]}>
                {formatSKR(skrBalance)}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.unlockBtn, !canAfford && styles.unlockBtnDisabled]}
            onPress={() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
              onUnlock();
            }}
            disabled={!canAfford}
            activeOpacity={0.85}
          >
            <Icon name="lock-open" size={16} color={canAfford ? '#000' : colors.textMuted} />
            <Text style={[styles.unlockBtnText, !canAfford && styles.unlockBtnTextDisabled]}>
              {canAfford ? `Unlock for ${formatSKR(cost)}` : 'Insufficient SKR'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={onDismiss}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    backgroundColor: colors.bgCard,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderLight,
    marginBottom: 24,
  },
  lockIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(167, 139, 250, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter_800ExtraBold',
    color: '#fff',
  },
  episodeName: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
    marginTop: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    borderRadius: 14,
    padding: 16,
    marginTop: 24,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoItem: { flex: 1, alignItems: 'center' },
  infoLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', color: colors.textMuted },
  infoValue: { fontSize: 18, fontFamily: 'Inter_800ExtraBold', color: colors.solana, marginTop: 4 },
  infoDivider: { width: 1, height: 36, backgroundColor: colors.border },
  unlockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 20,
  },
  unlockBtnDisabled: {
    backgroundColor: colors.bgElevated,
  },
  unlockBtnText: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#000' },
  unlockBtnTextDisabled: { color: colors.textMuted },
  cancelBtn: { paddingVertical: 16 },
  cancelText: { fontSize: 14, fontFamily: 'Inter_400Regular', color: colors.textSecondary },
});
