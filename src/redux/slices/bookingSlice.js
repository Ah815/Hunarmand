import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as bookingsApi from '../../api/bookings';

export const fetchBookings = createAsyncThunk('bookings/fetchList', (params) => bookingsApi.listBookings(params));
export const fetchBooking = createAsyncThunk('bookings/fetchOne', (id) => bookingsApi.getBooking(id));
export const runBookingAction = createAsyncThunk('bookings/act', ({ id, action, payload }) => bookingsApi.bookingAction(id, action, payload));

const slice = createSlice({
  name: 'bookings',
  initialState: { list: [], meta: null, current: null, status: 'idle' },
  reducers: {
    // Applied when a `booking:updated` socket event arrives, so open screens reflect status changes instantly.
    bookingPatched: (state, action) => {
      if (state.current?.id === action.payload.bookingId) state.current.status = action.payload.status;
      const row = state.list.find((b) => b.id === action.payload.bookingId);
      if (row) row.status = action.payload.status;
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchBookings.fulfilled, (s, a) => { s.list = a.payload.items; s.meta = a.payload.meta; })
      .addCase(fetchBooking.fulfilled, (s, a) => { s.current = a.payload; })
      .addCase(runBookingAction.fulfilled, (s, a) => { s.current = a.payload; });
  },
});
export const { bookingPatched } = slice.actions;
export const selectBookings = (state) => state.bookings.list;
export const selectCurrentBooking = (state) => state.bookings.current;
export default slice.reducer;
