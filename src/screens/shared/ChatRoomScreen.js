import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, FlatList, Pressable, StyleSheet, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import { launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchMessages, selectMessages, conversationRead } from '../../redux/slices/chatSlice';
import { getSocket } from '../../hooks/useSocket';
import { uploadMedia } from '../../api/uploads';
import * as chatApi from '../../api/chat';
import { colors, spacing, typography, radius } from '../../config/theme';
import { formatDateTime } from '../../utils/formatters';

export default function ChatRoomScreen({ route }) {
  const { conversationId } = route.params;
  const dispatch = useDispatch();
  const messages = useSelector(selectMessages(conversationId));
  const myId = useSelector((s) => s.auth.user?.id);
  const [text, setText] = useState('');
  const listRef = useRef(null);

  useFocusEffect(useCallback(() => {
    dispatch(fetchMessages({ conversationId }));
    const socket = getSocket();
    socket?.emit('conversation:join', { conversationId });
    chatApi.markRead(conversationId).then(() => dispatch(conversationRead(conversationId)));
  }, [conversationId, dispatch]));

  const send = async () => {
    if (!text.trim()) return;
    const body = text; setText('');
    const socket = getSocket();
    if (socket) socket.emit('message:send', { conversationId, text: body }, () => {});
    else await chatApi.sendMessageHttp(conversationId, { text: body });
  };
  const sendImage = async () => {
    const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1, quality: 0.7 });
    if (result.didCancel || !result.assets?.[0]) return;
    const asset = result.assets[0];
    const uploaded = await uploadMedia({ uri: asset.uri, fileName: asset.fileName, mimeType: asset.type, purpose: 'CHAT', resourceType: 'image' });
    await chatApi.sendMessageHttp(conversationId, { type: 'image', mediaAssetId: uploaded.id });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom']}>
        <FlatList
          ref={listRef} data={messages} keyExtractor={(m) => m.id} contentContainerStyle={styles.list}
          renderItem={({ item }) => <Bubble message={item} mine={item.senderId === myId} />}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        />
        <View style={styles.inputRow}>
          <Pressable onPress={sendImage} hitSlop={8}><Icon name="image" size={22} color={colors.primary} /></Pressable>
          <TextInput style={styles.input} placeholder="Message" value={text} onChangeText={setText} multiline />
          <Pressable onPress={send} style={styles.sendBtn}><Icon name="send" size={18} color={colors.white} /></Pressable>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
function Bubble({ message, mine }) {
  return (
    <View style={[styles.bubbleRow, mine && styles.bubbleRowMine]}>
      <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
        {message.type === 'image' && message.media?.url ? <Image source={{ uri: message.media.url }} style={styles.bubbleImg} /> : null}
        {message.text ? <Text style={mine ? styles.textMine : styles.textTheirs}>{message.text}</Text> : null}
        <Text style={[styles.time, mine && { color: colors.light }]}>{formatDateTime(message.createdAt)}</Text>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.sm },
  bubbleRow: { flexDirection: 'row' },
  bubbleRowMine: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '78%', borderRadius: radius.lg, padding: spacing.sm },
  bubbleTheirs: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 4 },
  bubbleMine: { backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  bubbleImg: { width: 180, height: 180, borderRadius: radius.md, marginBottom: 4 },
  textMine: { color: colors.white },
  textTheirs: { color: colors.text },
  time: { fontSize: 10, color: colors.textMuted, marginTop: 4, alignSelf: 'flex-end' },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, padding: spacing.md, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border },
  input: { flex: 1, maxHeight: 100, backgroundColor: colors.background, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: 8 },
  sendBtn: { width: 38, height: 38, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});
