import { createSlice } from '@reduxjs/toolkit';

// Holds the customer's chosen "current location" for search/job-posting, and live tracking state for an active booking.
const slice = createSlice({
  name: 'location',
  initialState: { current: null, tracking: null }, // current: {lat,lng,address}; tracking: {bookingId, vendor:{lat,lng}, distanceKm, etaMinutes}
  reducers: {
    currentLocationSet: (state, action) => { state.current = action.payload; },
    trackingUpdated: (state, action) => { state.tracking = action.payload; },
    trackingCleared: (state) => { state.tracking = null; },
  },
});
export const { currentLocationSet, trackingUpdated, trackingCleared } = slice.actions;
export const selectCurrentLocation = (state) => state.location.current;
export const selectTracking = (state) => state.location.tracking;
export default slice.reducer;
