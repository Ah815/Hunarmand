import client from './client';
export const listConversations = () => client.get('/chat/conversations').then((r) => r.data.data.items);
export const openConversation = (payload) => client.post('/chat/conversations', payload).then((r) => r.data.data);
export const listMessages = (conversationId, params) => client.get(`/chat/conversations/${conversationId}/messages`, { params }).then((r) => r.data.data.items);
export const sendMessageHttp = (conversationId, payload) => client.post(`/chat/conversations/${conversationId}/messages`, payload).then((r) => r.data.data);
export const markRead = (conversationId) => client.post(`/chat/conversations/${conversationId}/read`).then((r) => r.data);
