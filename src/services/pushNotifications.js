import { Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { request, check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import DeviceInfo from 'react-native-device-info';
import Toast from 'react-native-toast-message';
import * as miscApi from '../api/misc';

// Wires FCM end to end: permission -> token -> register with our backend -> keep it fresh -> show a toast
// for messages that arrive while the app is open (FCM does not display those on its own) -> unregister on
// logout. Call start() once, after the user is authenticated (see RootNavigator); call stop() on logout.

let unsubscribeTokenRefresh = null;
let unsubscribeForeground = null;
let unsubscribeOpenedApp = null;
let registeredToken = null;

async function ensurePermission() {
  // iOS asks through Firebase itself; Android 13+ (API 33+) needs the separate OS runtime permission.
  const authStatus = await messaging().requestPermission();
  const iosGranted = authStatus === messaging.AuthorizationStatus.AUTHORIZED || authStatus === messaging.AuthorizationStatus.PROVISIONAL;
  if (Platform.OS === 'ios') return iosGranted;
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    if ((await check(PERMISSIONS.ANDROID.POST_NOTIFICATIONS)) === RESULTS.GRANTED) return true;
    return (await request(PERMISSIONS.ANDROID.POST_NOTIFICATIONS)) === RESULTS.GRANTED;
  }
  return true; // older Android: notification permission is granted at install time
}

async function registerToken(token) {
  if (!token || token === registeredToken) return;
  try {
    await miscApi.registerDevice({ token, platform: Platform.OS, appVersion: DeviceInfo.getVersion() });
    registeredToken = token;
  } catch {
    // Best-effort: a failed registration just means this device won't get pushes until the next retry
    // (app relaunch or the next token refresh), which is preferable to blocking anything on it.
  }
}

// Handles a message that arrived while the app was in the foreground — FCM/OS won't show a banner for
// these on their own, so we surface a toast instead. Background/quit-state notifications use the OS's own
// notification tray and are handled by setBackgroundMessageHandler, registered once in index.js.
function showForegroundToast(message) {
  const title = message.notification?.title || message.data?.title;
  const body = message.notification?.body || message.data?.body;
  if (title || body) Toast.show({ type: 'info', text1: title, text2: body });
}

export async function start() {
  const granted = await ensurePermission();
  if (!granted) return;
  const token = await messaging().getToken();
  await registerToken(token);
  unsubscribeTokenRefresh = messaging().onTokenRefresh(registerToken);
  unsubscribeForeground = messaging().onMessage(async (msg) => showForegroundToast(msg));
  // Tapping a background notification to open the app — surfaced for screens to react to via the returned unsubscribe if needed later.
  unsubscribeOpenedApp = messaging().onNotificationOpenedApp(() => {});
}

export async function stop() {
  if (registeredToken) await miscApi.unregisterDevice(registeredToken).catch(() => {});
  unsubscribeTokenRefresh?.(); unsubscribeForeground?.(); unsubscribeOpenedApp?.();
  unsubscribeTokenRefresh = null; unsubscribeForeground = null; unsubscribeOpenedApp = null; registeredToken = null;
}
