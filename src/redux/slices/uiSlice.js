import { createSlice } from '@reduxjs/toolkit';

const slice = createSlice({
  name: 'ui',
  initialState: { isOffline: false },
  reducers: { setOffline: (state, action) => { state.isOffline = action.payload; } },
});
export const { setOffline } = slice.actions;
export const selectIsOffline = (state) => state.ui.isOffline;
export default slice.reducer;
