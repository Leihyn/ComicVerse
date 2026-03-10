import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar, TextInput, Image, Dimensions, ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Icon from '../components/Icon';
import { colors } from '../utils/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const GENRES = ['Thriller', 'Fantasy', 'Sci-Fi', 'Educational', 'Action', 'Horror', 'Romance'];

export default function CreateSeriesScreen({ navigation }: any) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('');
  const [coverUri, setCoverUri] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);

  const pickCover = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setCoverUri(result.assets[0].uri);
    }
  };

  const canPublish = title.trim().length > 0 && genre.length > 0;

  const handlePublish = async () => {
    setPublishing(true);
    // Simulate on-chain publishing
    await new Promise(r => setTimeout(r, 2500));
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
        <Text style={styles.successTitle}>Series Created</Text>
        <Text style={styles.successSub}>
          "{title}" is live on ComicVerse.{'\n'}
          Readers can discover it now.
        </Text>
        <TouchableOpacity
          style={styles.successBtn}
          onPress={() => navigation.navigate('UploadEpisode', { seriesTitle: title })}
        >
          <Text style={styles.successBtnText}>Upload First Episode</Text>
          <Icon name="arrow-forward" size={16} color="#000" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.successBtnSecondary}
          onPress={() => navigation.navigate('CreatorDashboard')}
        >
          <Text style={styles.successBtnSecondaryText}>Go to Dashboard</Text>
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
          <Text style={styles.headerTitle}>Create Series</Text>
          <View style={{ width: 38 }} />
        </View>

        {/* Cover Image */}
        <TouchableOpacity style={styles.coverPicker} onPress={pickCover} activeOpacity={0.85}>
          {coverUri ? (
            <Image source={{ uri: coverUri }} style={styles.coverImage} resizeMode="cover" />
          ) : (
            <View style={styles.coverPlaceholder}>
              <Icon name="arrow-up-circle" size={32} color={colors.primary} />
              <Text style={styles.coverPlaceholderText}>Tap to add cover</Text>
              <Text style={styles.coverPlaceholderSub}>3:4 ratio recommended</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Title */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>SERIES TITLE</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. The Glass Wallet"
            placeholderTextColor={colors.textMuted}
            maxLength={50}
          />
        </View>

        {/* Genre */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>GENRE</Text>
          <View style={styles.genreGrid}>
            {GENRES.map(g => (
              <TouchableOpacity
                key={g}
                style={[styles.genrePill, genre === g && styles.genrePillActive]}
                onPress={() => setGenre(g)}
              >
                <Text style={[styles.genrePillText, genre === g && styles.genrePillTextActive]}>
                  {g}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Description */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>DESCRIPTION</Text>
          <TextInput
            style={[styles.input, styles.inputMultiline]}
            value={description}
            onChangeText={setDescription}
            placeholder="What's your comic about?"
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={4}
            maxLength={300}
            textAlignVertical="top"
          />
          <Text style={styles.charCount}>{description.length}/300</Text>
        </View>

        {/* Moment Settings Preview */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>DEFAULT MOMENT TIERS</Text>
          <View style={styles.tierPreview}>
            {[
              { label: 'Gold', limit: '50', color: colors.gold },
              { label: 'Silver', limit: '500', color: '#CBD5E1' },
              { label: 'Bronze', limit: 'Unlimited', color: '#D97706' },
            ].map(tier => (
              <View key={tier.label} style={[styles.tierCard, { borderColor: tier.color + '40' }]}>
                <Text style={[styles.tierLabel, { color: tier.color }]}>{tier.label}</Text>
                <Text style={styles.tierLimit}>{tier.limit}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.tierNote}>Customize per episode after creation</Text>
        </View>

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
              <Text style={styles.publishBtnText}>Publishing to Solana...</Text>
            </View>
          ) : (
            <>
              <Icon name="paper-plane" size={16} color="#000" />
              <Text style={styles.publishBtnText}>Create Series</Text>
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
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: colors.text,
    letterSpacing: 0.5,
  },

  coverPicker: {
    marginHorizontal: 20,
    marginTop: 8,
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  coverImage: { width: '100%', height: '100%' },
  coverPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  coverPlaceholderText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },
  coverPlaceholderSub: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
  },

  field: {
    marginHorizontal: 20,
    marginTop: 24,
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
  inputMultiline: {
    minHeight: 100,
    paddingTop: 14,
  },
  charCount: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: 4,
  },

  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genrePill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  genrePillActive: {
    backgroundColor: colors.primary + '20',
    borderColor: colors.primary + '50',
  },
  genrePillText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: colors.textMuted,
  },
  genrePillTextActive: {
    color: colors.primary,
  },

  tierPreview: {
    flexDirection: 'row',
    gap: 10,
  },
  tierCard: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
  tierLabel: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  tierLimit: {
    fontSize: 16,
    fontFamily: 'Inter_800ExtraBold',
    color: colors.text,
  },
  tierNote: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    marginTop: 6,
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
  publishBtnDisabled: {
    opacity: 0.4,
  },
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
    marginBottom: 32,
  },
  successBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 12,
  },
  successBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    color: '#000',
  },
  successBtnSecondary: {
    paddingHorizontal: 28,
    paddingVertical: 12,
  },
  successBtnSecondaryText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },
});
