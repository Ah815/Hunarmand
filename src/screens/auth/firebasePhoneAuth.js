// Thin wrapper around @react-native-firebase/auth phone sign-in, isolated so screens don't import Firebase
// directly. Real device/simulator testing requires google-services.json / GoogleService-Info.plist (see README).
import auth from '@react-native-firebase/auth';

export async function sendOtp(phoneE164) {
  const confirmation = await auth().signInWithPhoneNumber(phoneE164);
  return confirmation; // has .confirm(code)
}
export async function confirmOtpAndGetIdToken(confirmation, code) {
  const cred = await confirmation.confirm(code);
  return cred.user.getIdToken();
}
