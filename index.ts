// Gesture handler must be imported first for @react-navigation/stack on web
import 'react-native-gesture-handler';

// Solana polyfills — MUST be before any other imports
import { Platform } from 'react-native';
if (Platform.OS !== 'web') {
  require('react-native-get-random-values');
}
import { Buffer } from 'buffer';
global.Buffer = Buffer as any;

if (Platform.OS !== 'web') {
  require('expo-dev-client');
}
import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);
