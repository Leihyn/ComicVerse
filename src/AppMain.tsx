import React, { useCallback, useState, useEffect } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { Platform } from 'react-native';
import { useFonts, Bangers_400Regular } from '@expo-google-fonts/bangers';
import { Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { View, Text, StyleSheet } from 'react-native';
import { AppProvider } from './context/AppContext';
import { colors } from './utils/colors';
import HomeScreen from './screens/HomeScreen';
import ComicDetailScreen from './screens/ComicDetailScreen';
import ReaderScreen from './screens/ReaderScreen';
import CollectionScreen from './screens/CollectionScreen';
import ProfileScreen from './screens/ProfileScreen';
import LeaderboardScreen from './screens/LeaderboardScreen';
import CreatorDashboardScreen from './screens/CreatorDashboardScreen';
import CreateSeriesScreen from './screens/CreateSeriesScreen';
import UploadEpisodeScreen from './screens/UploadEpisodeScreen';
import QuizScreen from './screens/QuizScreen';
import AppSplash from './components/AppSplash';

SplashScreen.preventAutoHideAsync().catch(() => {});

// Native stack doesn't work on web — use JS stack navigator for web
const createStack = Platform.OS === 'web'
  ? require('@react-navigation/stack').createStackNavigator
  : require('@react-navigation/native-stack').createNativeStackNavigator;
const Stack = createStack();

const darkTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.bg,
    card: colors.bgCard,
    text: colors.text,
    border: colors.border,
    notification: colors.danger,
  },
};

export default function AppMain() {
  const [fontsLoaded] = useFonts({
    Bangers_400Regular,
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });
  const [showSplash, setShowSplash] = useState(true);
  const [fontTimeout, setFontTimeout] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setFontTimeout(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded || fontTimeout) {
      await SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontTimeout]);

  if (!fontsLoaded && !fontTimeout) return null;

  return (
    <View style={{ flex: 1, height: Platform.OS === 'web' ? '100vh' as any : undefined }} onLayout={onLayoutRootView}>
      {showSplash && <AppSplash onComplete={() => setShowSplash(false)} />}
      <AppProvider>
        <NavigationContainer theme={darkTheme}>
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerShown: false,
              ...(Platform.OS !== 'web' && {
                animation: 'slide_from_right',
                contentStyle: { backgroundColor: colors.bg },
              }),
              ...(Platform.OS === 'web' && {
                cardStyle: { backgroundColor: colors.bg, flex: 1 },
              }),
            }}
          >
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="ComicDetail" component={ComicDetailScreen} />
            <Stack.Screen
              name="Reader"
              component={ReaderScreen}
              options={Platform.OS !== 'web' ? { animation: 'slide_from_bottom', gestureEnabled: false } : {}}
            />
            <Stack.Screen name="Collection" component={CollectionScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Leaderboard" component={LeaderboardScreen} />
            <Stack.Screen name="CreatorDashboard" component={CreatorDashboardScreen} />
            <Stack.Screen name="CreateSeries" component={CreateSeriesScreen} />
            <Stack.Screen name="UploadEpisode" component={UploadEpisodeScreen} />
            <Stack.Screen
              name="Quiz"
              component={QuizScreen}
              options={Platform.OS !== 'web' ? { animation: 'slide_from_bottom', gestureEnabled: false } : {}}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
      {Platform.OS === 'web' && (
        <View style={styles.webFooter} pointerEvents="box-none">
          <Text style={styles.webFooterText}>Built by </Text>
          <Text
            style={[styles.webFooterText, styles.webFooterLink]}
            {...({ href: 'https://x.com/faruukku', hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } } as any)}
          >
            @faruukku
          </Text>
        </View>
      )}
    </View>
  );
}

// Web-only footer credit. Sits inside the bottom tab bar's safe-area padding
// (right corner) so it never covers the tab icons or labels.
const styles = StyleSheet.create({
  webFooter: {
    position: 'absolute',
    right: 12,
    bottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 60,
  },
  webFooterText: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: colors.textMuted,
    letterSpacing: 0.3,
  },
  webFooterLink: {
    color: colors.primary,
    fontFamily: 'Inter_600SemiBold',
  },
});
