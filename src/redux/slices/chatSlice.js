import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as chatApi from '../../api/chat';

export const fetchConversations = createAsyncThunk('chat/fetchConversations', () => chatApi.listConversations());
export const fetchMessages = createAsyncThunk('chat/fetchMessages', ({ conversationId, before }) => chatApi.listMessages(conversationId, { before }));

const slice = createSlice({
  name: 'chat',
  initialState: { conversations: [], messagesByConversation: {}, status: 'idle' },
  reducers: {
    messageReceived: (state, action) => {
      const msg = action.payload;
      const list = state.messagesByConversation[msg.conversationId] || [];
      if (!list.some((m) => m.id === msg.id)) state.messagesByConversation[msg.conversationId] = [...list, msg];
      const conv = state.conversations.find((c) => c.id === msg.conversationId);
      if (conv) { conv.lastMessage = { text: msg.text, type: msg.type, at: msg.createdAt }; conv.unread += 1; }
    },
    conversationRead: (state, action) => { const c = state.conversations.find((x) => x.id === action.payload); if (c) c.unread = 0; },
  },
  extraReducers: (b) => {
    b.addCase(fetchConversations.fulfilled, (s, a) => { s.conversations = a.payload; })
      .addCase(fetchMessages.fulfilled, (s, a) => {
        const id = a.meta.arg.conversationId;
        const existing = s.messagesByConversation[id] || [];
        const merged = a.meta.arg.before ? [...a.payload, ...existing] : a.payload;
        s.messagesByConversation[id] = merged.filter((m, i, arr) => arr.findIndex((x) => x.id === m.id) === i);
      });
  },
});
export const { messageReceived, conversationRead } = slice.actions;
export const selectConversations = (state) => state.chat.conversations;
export const selectMessages = (conversationId) => (state) => state.chat.messagesByConversation[conversationId] || [];
export const selectUnreadTotal = (state) => state.chat.conversations.reduce((sum, c) => sum + (c.unread || 0), 0);
export default slice.reducer;
