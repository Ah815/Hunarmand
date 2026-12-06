import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as authApi from '../../api/auth';
import { saveTokens, loadTokens, clearTokens } from '../../api/tokenStorage';

export const bootstrapAuth = createAsyncThunk('auth/bootstrap', async (_, { rejectWithValue }) => {
  const tokens = await loadTokens();
  if (!tokens) return rejectWithValue('NO_SESSION');
  try { return { user: await authApi.me() }; } catch (e) { await clearTokens(); return rejectWithValue(e.code); }
});
export const loginThunk = createAsyncThunk('auth/login', async (payload) => {
  const data = await authApi.login(payload);
  await saveTokens(data);
  return data.user;
});
export const registerCustomerThunk = createAsyncThunk('auth/registerCustomer', async (payload) => {
  const data = await authApi.registerCustomer(payload);
  await saveTokens(data);
  return data.user;
});
export const registerVendorThunk = createAsyncThunk('auth/registerVendor', async (payload) => {
  const data = await authApi.registerVendor(payload);
  await saveTokens(data);
  return data.user;
});
export const logoutThunk = createAsyncThunk('auth/logout', async () => {
  const tokens = await loadTokens();
  await authApi.logout(tokens?.refreshToken).catch(() => {}); // still clear locally even if the network call fails
  await clearTokens();
});

const initialState = { status: 'idle', user: null, error: null }; // status: idle | loading | authenticated | guest

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionExpired: (state) => { state.status = 'guest'; state.user = null; },
    userUpdated: (state, action) => { state.user = { ...state.user, ...action.payload }; },
  },
  extraReducers: (b) => {
    b.addCase(bootstrapAuth.pending, (s) => { s.status = 'loading'; })
      .addCase(bootstrapAuth.fulfilled, (s, a) => { s.status = 'authenticated'; s.user = a.payload.user; })
      .addCase(bootstrapAuth.rejected, (s) => { s.status = 'guest'; s.user = null; })
      .addMatcher((a) => [loginThunk.fulfilled, registerCustomerThunk.fulfilled, registerVendorThunk.fulfilled].some((t) => t.match(a)), (s, a) => { s.status = 'authenticated'; s.user = a.payload; s.error = null; })
      .addMatcher((a) => [loginThunk.rejected, registerCustomerThunk.rejected, registerVendorThunk.rejected].some((t) => t.match(a)), (s, a) => { s.error = a.error.message; })
      .addCase(logoutThunk.fulfilled, (s) => { s.status = 'guest'; s.user = null; });
  },
});
export const { sessionExpired, userUpdated } = slice.actions;
export const selectUser = (state) => state.auth.user;
export const selectRole = (state) => state.auth.user?.role;
export const selectIsApprovedVendor = (state) => state.auth.user?.role === 'vendor' && state.auth.user?.verificationStatus === 'APPROVED';
export default slice.reducer;
