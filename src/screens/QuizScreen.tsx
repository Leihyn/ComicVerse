import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, StatusBar,
  Animated, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '../components/Icon';
import { useApp } from '../context/AppContext';
import { colors } from '../utils/colors';
import { getQuizForEpisode } from '../data/quizzes';
import { Haptics } from '../utils/haptics';
import { QuizQuestion } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function QuizScreen({ route, navigation }: any) {
  const { comicId, episodeId, episodeTitle, comicTitle } = route.params;
  const { markEpisodeRead, walletConnected } = useApp();

  const quiz = getQuizForEpisode(episodeId);
  const questions = quiz?.questions || [];
  const passThreshold = quiz?.passThreshold || 2;

  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [finished, setFinished] = useState(false);
  const [passed, setPassed] = useState(false);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const question: QuizQuestion | undefined = questions[currentQ];

  const handleSelect = (index: number) => {
    if (answered) return;
    setSelected(index);
    setAnswered(true);

    const isCorrect = index === question?.correctIndex;
    if (isCorrect) {
      setCorrectCount(prev => prev + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      // Shake animation
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 6, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();
    }
  };

  const handleNext = () => {
    if (currentQ + 1 >= questions.length) {
      // Quiz complete — correctCount already includes current answer from handleSelect
      const didPass = correctCount >= passThreshold;
      setPassed(didPass);
      setFinished(true);

      if (didPass) {
        markEpisodeRead(comicId, episodeId);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      return;
    }

    // Transition to next question
    Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      setCurrentQ(prev => prev + 1);
      setSelected(null);
      setAnswered(false);
      shakeAnim.setValue(0);
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    });
  };

  const handleRetry = () => {
    setCurrentQ(0);
    setSelected(null);
    setCorrectCount(0);
    setAnswered(false);
    setFinished(false);
    setPassed(false);
    fadeAnim.setValue(1);
    shakeAnim.setValue(0);
  };

  // No quiz data — skip directly
  if (!quiz || questions.length === 0) {
    markEpisodeRead(comicId, episodeId);
    navigation.goBack();
    return null;
  }

  // --- Finished State ---
  if (finished) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <View style={styles.resultContainer}>
          {passed ? (
            <>
              <View style={styles.resultIconWrap}>
                <LinearGradient
                  colors={[colors.success + '30', 'transparent']}
                  style={StyleSheet.absoluteFillObject}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                />
                <Icon name="checkmark-circle" size={64} color={colors.success} />
              </View>
              <Text style={styles.resultTitle}>Quiz Passed</Text>
              <Text style={styles.resultScore}>
                {correctCount}/{questions.length} correct
              </Text>
              <Text style={styles.resultSub}>
                +0.5 SKR earned for proving you read
              </Text>

              <TouchableOpacity
                style={styles.resultBtn}
                onPress={() => navigation.goBack()}
              >
                <Text style={styles.resultBtnText}>Continue</Text>
                <Icon name="arrow-forward" size={16} color="#000" />
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={[styles.resultIconWrap, { borderColor: colors.danger + '30' }]}>
                <Icon name="close-circle" size={64} color={colors.danger} />
              </View>
              <Text style={styles.resultTitle}>Not Quite</Text>
              <Text style={styles.resultScore}>
                {correctCount}/{questions.length} correct (need {passThreshold})
              </Text>
              <Text style={styles.resultSub}>
                Re-read the episode and try again to earn SKR
              </Text>

              <TouchableOpacity style={styles.resultBtn} onPress={handleRetry}>
                <Icon name="refresh" size={16} color="#000" />
                <Text style={styles.resultBtnText}>Retry Quiz</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.resultBtnSecondary}
                onPress={() => navigation.goBack()}
              >
                <Text style={styles.resultBtnSecondaryText}>Back to Episode</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    );
  }

  // --- Quiz Question ---
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
          <Icon name="close" size={20} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerSub}>{comicTitle}</Text>
          <Text style={styles.headerTitle}>Episode Quiz</Text>
        </View>
        <View style={{ width: 38 }} />
      </View>

      {/* Progress dots */}
      <View style={styles.progressRow}>
        {questions.map((_, i) => (
          <View
            key={i}
            style={[
              styles.progressDot,
              i === currentQ && styles.progressDotActive,
              i < currentQ && styles.progressDotDone,
            ]}
          />
        ))}
      </View>

      {/* Question */}
      <Animated.View
        style={[
          styles.questionContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateX: shakeAnim }],
          },
        ]}
      >
        <Text style={styles.questionNumber}>
          Question {currentQ + 1} of {questions.length}
        </Text>
        <Text style={styles.questionText}>{question?.question}</Text>

        {/* Options */}
        <View style={styles.optionsContainer}>
          {question?.options.map((option, i) => {
            const isSelected = selected === i;
            const isCorrect = i === question.correctIndex;
            const showResult = answered;

            let optionStyle = styles.option;
            let textColor = colors.text;

            if (showResult && isCorrect) {
              optionStyle = { ...styles.option, ...styles.optionCorrect };
              textColor = colors.success;
            } else if (showResult && isSelected && !isCorrect) {
              optionStyle = { ...styles.option, ...styles.optionWrong };
              textColor = colors.danger;
            } else if (isSelected) {
              optionStyle = { ...styles.option, ...styles.optionSelected };
              textColor = colors.primary;
            }

            return (
              <TouchableOpacity
                key={i}
                style={[
                  styles.option,
                  showResult && isCorrect && styles.optionCorrect,
                  showResult && isSelected && !isCorrect && styles.optionWrong,
                  !showResult && isSelected && styles.optionSelected,
                ]}
                onPress={() => handleSelect(i)}
                disabled={answered}
                activeOpacity={0.85}
              >
                <View style={[
                  styles.optionLetter,
                  showResult && isCorrect && { backgroundColor: colors.success + '30', borderColor: colors.success },
                  showResult && isSelected && !isCorrect && { backgroundColor: colors.danger + '30', borderColor: colors.danger },
                  !showResult && isSelected && { backgroundColor: colors.primary + '30', borderColor: colors.primary },
                ]}>
                  <Text style={[
                    styles.optionLetterText,
                    showResult && isCorrect && { color: colors.success },
                    showResult && isSelected && !isCorrect && { color: colors.danger },
                    !showResult && isSelected && { color: colors.primary },
                  ]}>
                    {String.fromCharCode(65 + i)}
                  </Text>
                </View>
                <Text style={[
                  styles.optionText,
                  showResult && isCorrect && { color: colors.success },
                  showResult && isSelected && !isCorrect && { color: colors.danger },
                  !showResult && isSelected && { color: colors.primary },
                ]}>
                  {option}
                </Text>
                {showResult && isCorrect && (
                  <Icon name="checkmark-circle" size={20} color={colors.success} />
                )}
                {showResult && isSelected && !isCorrect && (
                  <Icon name="close-circle" size={20} color={colors.danger} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </Animated.View>

      {/* Next button */}
      {answered && (
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
            <Text style={styles.nextBtnText}>
              {currentQ + 1 >= questions.length ? 'See Results' : 'Next Question'}
            </Text>
            <Icon name="arrow-forward" size={16} color="#000" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 56,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: { alignItems: 'center' },
  headerSub: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: colors.text,
    marginTop: 2,
  },

  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  progressDotActive: {
    width: 28,
    backgroundColor: colors.primary,
    borderRadius: 5,
  },
  progressDotDone: {
    backgroundColor: colors.success,
  },

  questionContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  questionNumber: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  questionText: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: colors.text,
    lineHeight: 30,
    marginBottom: 32,
  },

  optionsContainer: { gap: 12 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.bgCard,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  optionSelected: {
    borderColor: colors.primary + '60',
    backgroundColor: colors.primary + '08',
  },
  optionCorrect: {
    borderColor: colors.success + '60',
    backgroundColor: colors.success + '08',
  },
  optionWrong: {
    borderColor: colors.danger + '60',
    backgroundColor: colors.danger + '08',
  },
  optionLetter: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionLetterText: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: colors.textMuted,
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: colors.text,
    lineHeight: 21,
  },

  bottomBar: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 16,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderRadius: 14,
  },
  nextBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#000',
  },

  // Result screen
  resultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  resultIconWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    overflow: 'hidden',
  },
  resultTitle: {
    fontSize: 32,
    fontFamily: 'Bangers_400Regular',
    color: colors.text,
    letterSpacing: 1,
    marginBottom: 8,
  },
  resultScore: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: colors.textSecondary,
    marginBottom: 8,
  },
  resultSub: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 32,
  },
  resultBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 14,
    width: '100%',
  },
  resultBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#000',
  },
  resultBtnSecondary: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginTop: 8,
  },
  resultBtnSecondaryText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: colors.primary,
  },
});
