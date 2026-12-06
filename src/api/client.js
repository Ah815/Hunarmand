import axios from 'axios';
import { API_URL } from '../config/constants';
import { loadTokens, saveTokens, clearTokens } from './tokenStorage';

// Set by the redux store at startup so a forced logout (revoked session) can dispatch back to the Auth stack
// without this module importing the store directly (avoids a circular import).
let onSessionExpired = () => {};
export const registerSessionExpiredHandler = (fn) => { onSessionExpired = fn; };

const client = axios.create({ baseURL: API_URL, timeout: 20000 });

client.interceptors.request.use(async (config) => {
  const tokens = await loadTokens();
  if (tokens?.accessToken) config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  return config;
});

// Single-flight refresh: concurrent 401s all await the same refresh call instead of racing.
let refreshing = null;
async function refreshAccessToken() {
  const tokens = await loadTokens();
  if (!tokens?.refreshToken) throw new Error('NO_REFRESH_TOKEN');
  const res = await axios.post(`${API_URL}/auth/refresh`, { refreshToken: tokens.refreshToken });
  await saveTokens(res.data.data);
  return res.data.data.accessToken;
}

client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { config, response } = error;
    if (response?.status === 401 && !config?._retried && !config?.url?.includes('/auth/')) {
      config._retried = true;
      try {
        refreshing = refreshing || refreshAccessToken();
        const accessToken = await refreshing;
        refreshing = null;
        config.headers.Authorization = `Bearer ${accessToken}`;
        return client(config);
      } catch (e) {
        refreshing = null;
        await clearTokens();
        onSessionExpired();
      }
    }
    return Promise.reject(normalizeError(error));
  },
);

// Every screen gets a consistent { message, code, status } instead of an Axios error shape.
function normalizeError(error) {
  if (error.response) return { status: error.response.status, code: error.response.data?.code || 'ERROR', message: error.response.data?.message || 'Something went wrong', details: error.response.data?.details };
  if (error.request) return { status: 0, code: 'NETWORK_ERROR', message: 'Check your internet connection and try again.' };
  return { status: 0, code: 'CLIENT_ERROR', message: error.message };
}

export default client;
