import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as vendorsApi from '../../api/vendors';

export const fetchMyVendorProfile = createAsyncThunk('vendorProfile/fetchMine', () => vendorsApi.getMyVendorProfile());
export const saveMyVendorProfile = createAsyncThunk('vendorProfile/save', (payload) => vendorsApi.saveVendorProfile(payload));
export const fetchEarnings = createAsyncThunk('vendorProfile/earnings', () => vendorsApi.getEarnings());

const slice = createSlice({
  name: 'vendorProfile',
  initialState: { profile: null, earnings: null, status: 'idle' },
  reducers: { setOnline: (state, action) => { if (state.profile) state.profile.isOnline = action.payload; } },
  extraReducers: (b) => {
    b.addCase(fetchMyVendorProfile.pending, (s) => { s.status = 'loading'; })
      .addCase(fetchMyVendorProfile.fulfilled, (s, a) => { s.status = 'ready'; s.profile = a.payload; })
      .addCase(saveMyVendorProfile.fulfilled, (s, a) => { s.profile = a.payload; })
      .addCase(fetchEarnings.fulfilled, (s, a) => { s.earnings = a.payload; });
  },
});
export const { setOnline } = slice.actions;
export const selectVendorProfile = (state) => state.vendorProfile.profile;
export const selectEarnings = (state) => state.vendorProfile.earnings;
export default slice.reducer;
