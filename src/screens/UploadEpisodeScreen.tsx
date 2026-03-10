import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar, TextInput, Image, Dimensions, ActivityIndicator,
  FlatList,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Icon from '../components/Icon';
import { colors } from '../utils/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PANEL_SIZE = (SCREEN_WIDTH - 60) / 3;

interface PanelData {
  uri: string;
  isMoment: boolean;
  momentTier: 'gold' | 'silver' | 'bronze' | null;
}

interface QuizQuestionInput {
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
}

export default function UploadEpisodeScreen({ route, navigation }: any) {
  const seriesTitle = route?.params?.seriesTitle || 'Untitled Series';
  const [episodeTitle, setEpisodeTitle] = useState('');
  const [panels, setPanels] = useState<PanelData[]>([]);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestionInput[]>([
    { question: '', options: ['', '', '', ''], correctIndex: 0 },
  ]);

  const addPanels = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 20,
    });
    if (!result.canceled && result.assets.length > 0) {
      const newPanels: PanelData[] = result.assets.map(a => ({
        uri: a.uri,
        isMoment: false,
        momentTier: null,
      }));
      setPanels(prev => [...prev, ...newPanels]);
    }
  };

  const toggleMoment = (index: number) => {
    setPanels(prev => prev.map((p, i) => {
      if (i !== index) return p;
      if (p.isMoment) return { ...p, isMoment: false, momentTier: null };
      return { ...p, isMoment: true, momentTier: 'gold' };
    }));
  };

  const cycleTier = (index: number) => {
    const tiers: ('gold' | 'silver' | 'bronze')[] = ['gold', 'silver', 'bronze'];
    setPanels(prev => prev.map((p, i) => {
      if (i !== index || !p.isMoment) return p;
      const currentIdx = tiers.indexOf(p.momentTier || 'gold');
      return { ...p, momentTier: tiers[(currentIdx + 1) % tiers.length] };
    }));
  };

  const removePanel = (index: number) => {
    setPanels(prev => prev.filter((_, i) => i !== index));
  };

  const momentCount = panels.filter(p => p.isMoment).length;
  const canPublish = episodeTitle.trim().length > 0 && panels.length >= 2;

  const handlePublish = async () => {
    setPublishing(true);
    await new Promise(r => setTimeout(r, 3000));
    setPublishing(false);
    setPublished(true);
  };

  if (published) {
    return (
      <View style={[styles.container, styles.centered]}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <View style={styles.successIcon}>
          <Icon name="checkmark-circle" size={64} color={colors.success} />
        </View>
        <Text style={styles.successTitle}>Episode Published</Text>
        <Text style={styles.successSub}>
          "{episodeTitle}" is live.{'\n'}
          {panels.length} panels, {momentCount} moments.{'\n'}
          Readers can start collecting now.
        </Text>
        <View style={styles.successStats}>
          <View style={styles.successStatItem}>
            <Text style={styles.successStatNum}>{panels.length}</Text>
            <Text style={styles.successStatLabel}>Panels</Text>
          </View>
          <View style={styles.successStatItem}>
            <Text style={[styles.successStatNum, { color: colors.gold }]}>{momentCount}</Text>
            <Text style={styles.successStatLabel}>Moments</Text>
          </View>
          <View style={styles.successStatItem}>
            <Text style={[styles.successStatNum, { color: colors.success }]}>+0.5</Text>
            <Text style={styles.successStatLabel}>SKR/read</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.successBtn}
          onPress={() => navigation.navigate('CreatorDashboard')}
        >
          <Text style={styles.successBtnText}>Go to Dashboard</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Icon name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Upload Episode</Text>
            <Text style={styles.headerSub}>{seriesTitle}</Text>
          </View>
          <View style={{ width: 38 }} />
        </View>

        {/* Episode Title */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>EPISODE TITLE</Text>
          <TextInput
            style={styles.input}
            value={episodeTitle}
            onChangeText={setEpisodeTitle}
            placeholder="e.g. The Discovery"
            placeholderTextColor={colors.textMuted}
            maxLength={60}
          />
        </View>

        {/* Panels */}
        <View style={styles.field}>
          <View style={styles.fieldHeader}>
            <Text style={styles.fieldLabel}>PANELS ({panels.length})</Text>
            {momentCount > 0 && (
              <Text style={[styles.fieldLabel, { color: colors.gold }]}>
                {momentCount} MOMENTS
              </Text>
            )}
          </View>

          <View style={styles.panelGrid}>
            {panels.map((panel, index) => (
              <View key={index} style={styles.panelWrapper}>
                <Image source={{ uri: panel.uri }} style={styles.panelImage} resizeMode="cover" />

                {/* Panel number */}
                <View style={styles.panelNumber}>
                  <Text style={styles.panelNumberText}>{index + 1}</Text>
                </View>

                {/* Remove button */}
                <TouchableOpacity
                  style={styles.panelRemove}
                  onPress={() => removePanel(index)}
                >
                  <Icon name="close" size={12} color="#fff" />
                </TouchableOpacity>

                {/* Moment toggle */}
                <TouchableOpacity
                  style={[
                    styles.momentToggle,
                    panel.isMoment && styles.momentToggleActive,
                    panel.isMoment && panel.momentTier === 'gold' && { borderColor: colors.gold },
                    panel.isMoment && panel.momentTier === 'silver' && { borderColor: '#CBD5E1' },
                    panel.isMoment && panel.momentTier === 'bronze' && { borderColor: '#D97706' },
                  ]}
                  onPress={() => toggleMoment(index)}
                  onLongPress={() => cycleTier(index)}
                >
                  <Icon
                    name="diamond"
                    size={14}
                    color={
                      !panel.isMoment ? colors.textMuted :
                      panel.momentTier === 'gold' ? colors.gold :
                      panel.momentTier === 'silver' ? '#CBD5E1' :
                      '#D97706'
                    }
                  />
                </TouchableOpacity>

                {/* Moment tier label */}
                {panel.isMoment && (
                  <TouchableOpacity
                    style={[
                      styles.tierBadge,
                      panel.momentTier === 'gold' && { backgroundColor: colors.gold + '30' },
                      panel.momentTier === 'silver' && { backgroundColor: '#CBD5E130' },
                      panel.momentTier === 'bronze' && { backgroundColor: '#D9770630' },
                    ]}
                    onPress={() => cycleTier(index)}
                  >
                    <Text style={[
                      styles.tierBadgeText,
                      panel.momentTier === 'gold' && { color: colors.gold },
                      panel.momentTier === 'silver' && { color: '#CBD5E1' },
                      panel.momentTier === 'bronze' && { color: '#D97706' },
                    ]}>
                      {panel.momentTier?.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}

            {/* Add panels button */}
            <TouchableOpacity style={styles.addPanelBtn} onPress={addPanels}>
              <Icon name="arrow-up-circle" size={24} color={colors.primary} />
              <Text style={styles.addPanelText}>Add{'\n'}Panels</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.momentHint}>
            Tap diamond to mark as moment. Long press to cycle tier (Gold/Silver/Bronze).
          </Text>
        </View>

        {/* Quiz Questions */}
        <View style={styles.field}>
          <View style={styles.fieldHeader}>
            <Text style={styles.fieldLabel}>QUIZ QUESTIONS ({quizQuestions.length})</Text>
            <Text style={[styles.fieldLabel, { color: colors.primary }]}>
              READERS PROVE THEY READ
            </Text>
          </View>

          {quizQuestions.map((q, qi) => (
            <View key={qi} style={styles.quizCard}>
              <View style={styles.quizCardHeader}>
                <Text style={styles.quizCardNum}>Q{qi + 1}</Text>
                {quizQuestions.length > 1 && (
                  <TouchableOpacity
                    onPress={() => setQuizQuestions(prev => prev.filter((_, i) => i !== qi))}
                  >
                    <Icon name="close-circle" size={18} color={colors.textMuted} />
                  </TouchableOpacity>
                )}
              </View>
              <TextInput
                style={styles.quizInput}
                value={q.question}
                onChangeText={(text) => {
                  setQuizQuestions(prev => prev.map((item, i) =>
                    i === qi ? { ...item, question: text } : item,
                  ));
                }}
                placeholder="Enter your question..."
                placeholderTextColor={colors.textMuted}
                maxLength={120}
              />
              {q.options.map((opt, oi) => (
                <View key={oi} style={styles.quizOptionRow}>
                  <TouchableOpacity
                    style={[
                      styles.quizRadio,
                      q.correctIndex === oi && styles.quizRadioActive,
                    ]}
                    onPress={() => {
                      setQuizQuestions(prev => prev.map((item, i) =>
                        i === qi ? { ...item, correctIndex: oi } : item,
                      ));
                    }}
                  >
                    {q.correctIndex === oi && (
                      <Icon name="checkmark" size={10} color={colors.success} />
                    )}
                  </TouchableOpacity>
                  <TextInput
                    style={styles.quizOptionInput}
                    value={opt}
                    onChangeText={(text) => {
                      setQuizQuestions(prev => prev.map((item, i) => {
                        if (i !== qi) return item;
                        const newOpts = [...item.options] as [string, string, string, string];
                        newOpts[oi] = text;
                        return { ...item, options: newOpts };
                      }));
                    }}
                    placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                    placeholderTextColor={colors.textMuted}
                    maxLength={80}
                  />
                </View>
              ))}
            </View>
          ))}

          {quizQuestions.length < 5 && (
            <TouchableOpacity
              style={styles.addQuizBtn}
              onPress={() => setQuizQuestions(prev => [
                ...prev,
                { question: '', options: ['', '', '', ''], correctIndex: 0 },
              ])}
            >
              <Icon name="add-circle" size={18} color={colors.primary} />
              <Text style={styles.addQuizText}>Add Question</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.momentHint}>
            Readers must pass {Math.min(2, quizQuestions.length)}/{quizQuestions.length} to earn SKR. Tap circle to mark correct answer.
          </Text>
        </View>

        {/* Earnings Preview */}
        {panels.length > 0 && (
          <View style={styles.earningsPreview}>
            <Text style={styles.earningsTitle}>Estimated Earnings Per Reader</Text>
            <View style={styles.earningsRow}>
              <View style={styles.earningsItem}>
                <Text style={[styles.earningsNum, { color: colors.success }]}>+0.5</Text>
                <Text style={styles.earningsLabel}>SKR per read</Text>
              </View>
              <View style={styles.earningsItem}>
                <Text style={[styles.earningsNum, { color: colors.gold }]}>
                  +{(momentCount * 0.5).toFixed(1)}
                </Text>
                <Text style={styles.earningsLabel}>SKR from moments</Text>
              </View>
              <View style={styles.earningsItem}>
                <Text style={[styles.earningsNum, { color: colors.solana }]}>variable</Text>
                <Text style={styles.earningsLabel}>SKR from tips</Text>
              </View>
            </View>
          </View>
        )}

        {/* Publish Button */}
        <TouchableOpacity
          style={[styles.publishBtn, !canPublish && styles.publishBtnDisabled]}
          onPress={handlePublish}
          disabled={!canPublish || publishing}
          activeOpacity={0.85}
        >
          {publishing ? (
            <View style={styles.publishingRow}>
              <ActivityIndicator color="#000" size="small" />
              <Text style={styles.publishBtnText}>Minting to Solana...</Text>
            </View>
          ) : (
            <>
              <Icon name="flash" size={16} color="#000" />
              <Text style={styles.publishBtnText}>
                Publish Episode ({panels.length} panels)
              </Text>
            </>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  centered: { justifyContent: 'center', alignItems: 'center', padding: 40 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 56,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(13,13,20,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  headerCenter: { alignItems: 'center' },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: colors.text,
    letterSpacing: 0.5,
  },
  headerSub: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    marginTop: 1,
  },

  field: {
    marginHorizontal: 20,
    marginTop: 24,
  },
  fieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    color: colors.textMuted,
    letterSpacing: 2,
    marginBottom: 10,
  },
  input: {
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: colors.text,
  },

  panelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  panelWrapper: {
    width: PANEL_SIZE,
    height: PANEL_SIZE * 1.3,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  panelImage: {
    width: '100%',
    height: '100%',
  },
  panelNumber: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(6,6,9,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  panelNumberText: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    color: colors.text,
  },
  panelRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(248,113,113,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  momentToggle: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(6,6,9,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  momentToggleActive: {
    backgroundColor: 'rgba(6,6,9,0.9)',
  },
  tierBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tierBadgeText: {
    fontSize: 8,
    fontFamily: 'Inter_800ExtraBold',
    letterSpacing: 0.5,
  },
  addPanelBtn: {
    width: PANEL_SIZE,
    height: PANEL_SIZE * 1.3,
    borderRadius: 10,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.primary + '30',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  addPanelText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
    textAlign: 'center',
  },
  momentHint: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    marginTop: 8,
  },

  quizCard: {
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  quizCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  quizCardNum: {
    fontSize: 12,
    fontFamily: 'Inter_800ExtraBold',
    color: colors.primary,
    letterSpacing: 1,
  },
  quizInput: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: colors.text,
    marginBottom: 8,
  },
  quizOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  quizRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quizRadioActive: {
    borderColor: colors.success,
    backgroundColor: colors.success + '20',
  },
  quizOptionInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: colors.text,
  },
  addQuizBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.primary + '30',
    borderStyle: 'dashed' as any,
    marginTop: 4,
  },
  addQuizText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },

  earningsPreview: {
    marginHorizontal: 20,
    marginTop: 24,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.success + '20',
  },
  earningsTitle: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: 12,
  },
  earningsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  earningsItem: { alignItems: 'center' },
  earningsNum: {
    fontSize: 20,
    fontFamily: 'Inter_800ExtraBold',
  },
  earningsLabel: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    marginTop: 2,
  },

  publishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 32,
    paddingVertical: 16,
    borderRadius: 14,
  },
  publishBtnDisabled: { opacity: 0.4 },
  publishBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#000',
  },
  publishingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  successIcon: { marginBottom: 20 },
  successTitle: {
    fontSize: 28,
    fontFamily: 'Bangers_400Regular',
    color: colors.text,
    letterSpacing: 1,
    marginBottom: 12,
  },
  successSub: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  successStats: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 32,
  },
  successStatItem: { alignItems: 'center' },
  successStatNum: {
    fontSize: 22,
    fontFamily: 'Inter_800ExtraBold',
    color: colors.text,
  },
  successStatLabel: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    marginTop: 2,
  },
  successBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
  },
  successBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    color: '#000',
  },
});
