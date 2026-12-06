import { configureStore } from '@reduxjs/toolkit';
import auth from './slices/authSlice';
import vendorProfile from './slices/vendorProfileSlice';
import vendorSearch from './slices/vendorSearchSlice';
import jobs from './slices/jobSlice';
import bookings from './slices/bookingSlice';
import chat from './slices/chatSlice';
import notifications from './slices/notificationSlice';
import location from './slices/locationSlice';
import ui from './slices/uiSlice';

export const store = configureStore({
  reducer: { auth, vendorProfile, vendorSearch, jobs, bookings, chat, notifications, location, ui },
});
