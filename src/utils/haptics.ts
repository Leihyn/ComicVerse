import { Platform } from 'react-native';

// Web-safe haptics wrapper — expo-haptics crashes on web import
const noop = () => Promise.resolve();

type ImpactStyle = 'Heavy' | 'Medium' | 'Light';
type NotificationType = 'Success' | 'Warning' | 'Error';

let _Haptics: any = null;

if (Platform.OS !== 'web') {
  try {
    _Haptics = require('expo-haptics');
  } catch {}
}

export const Haptics = {
  impactAsync: (style?: any) => {
    if (_Haptics) return _Haptics.impactAsync(style).catch(noop);
    return noop();
  },
  notificationAsync: (type?: any) => {
    if (_Haptics) return _Haptics.notificationAsync(type).catch(noop);
    return noop();
  },
  ImpactFeedbackStyle: _Haptics?.ImpactFeedbackStyle ?? { Heavy: 'Heavy', Medium: 'Medium', Light: 'Light' },
  NotificationFeedbackType: _Haptics?.NotificationFeedbackType ?? { Success: 'Success', Warning: 'Warning', Error: 'Error' },
};
