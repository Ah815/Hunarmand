import * as Keychain from 'react-native-keychain';

// Tokens live only in Keychain/Keystore — never in Redux, AsyncStorage, or plain JS memory beyond a request.
const SERVICE = 'hunarmand.auth';

export async function saveTokens({ accessToken, refreshToken }) {
  await Keychain.setGenericPassword('tokens', JSON.stringify({ accessToken, refreshToken }), { service: SERVICE });
}
export async function loadTokens() {
  const creds = await Keychain.getGenericPassword({ service: SERVICE });
  if (!creds) return null;
  try { return JSON.parse(creds.password); } catch { return null; }
}
export async function clearTokens() {
  await Keychain.resetGenericPassword({ service: SERVICE });
}
