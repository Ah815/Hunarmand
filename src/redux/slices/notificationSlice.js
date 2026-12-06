import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as miscApi from '../../api/misc';

export const fetchNotifications = createAsyncThunk('notifications/fetch', (params) => miscApi.listNotifications(params));
export const markAllRead = createAsyncThunk('notifications/markAllRead', async () => { await miscApi.markAllNotificationsRead(); });

const slice = createSlice({
  name: 'notifications',
  initialState: { items: [], unread: 0, status: 'idle' },
  reducers: { notificationReceived: (state, action) => { state.items.unshift(action.payload); state.unread += 1; } },
  extraReducers: (b) => {
    b.addCase(fetchNotifications.fulfilled, (s, a) => { s.items = a.payload.items; s.unread = a.payload.unread; })
      .addCase(markAllRead.fulfilled, (s) => { s.unread = 0; s.items = s.items.map((i) => ({ ...i, isRead: true })); });
  },
});
export const { notificationReceived } = slice.actions;
export const selectNotifications = (state) => state.notifications.items;
export const selectUnreadNotifications = (state) => state.notifications.unread;
export default slice.reducer;
