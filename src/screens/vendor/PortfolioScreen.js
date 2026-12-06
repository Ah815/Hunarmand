import React, { useCallback, useState } from 'react';
import { View, Text, Image, FlatList, Pressable, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/Feather';
import ScreenContainer from '../../components/ScreenContainer';
import EmptyState from '../../components/EmptyState';
import { uploadMedia } from '../../api/uploads';
import * as vendorsApi from '../../api/vendors';
import { colors, spacing, radius } from '../../config/theme';

export default function PortfolioScreen() {
  const [items, setItems] = useState([]);
  const load = useCallback(() => { vendorsApi.listMyPortfolio().then(setItems); }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const addItem = async () => {
    const result = await launchImageLibrary({ mediaType: 'mixed', selectionLimit: 5, quality: 0.8 });
    if (result.didCancel || !result.assets) return;
    const assetIds = [];
    for (const asset of result.assets) {
      const uploaded = await uploadMedia({ uri: asset.uri, fileName: asset.fileName, mimeType: asset.type, purpose: 'PORTFOLIO', resourceType: asset.type?.startsWith('video') ? 'video' : 'image' });
      assetIds.push(uploaded.id);
    }
    await vendorsApi.addPortfolioItem({ type: 'image', assetIds });
    load();
  };
  const remove = async (id) => { await vendorsApi.removePortfolioItem(id); load(); };

  return (
    <ScreenContainer scroll={false}>
      <Pressable style={styles.addRow} onPress={addItem}><Icon name="plus-circle" size={18} color={colors.primary} /><Text style={styles.addText}>Add photos or videos</Text></Pressable>
      <FlatList
        data={items} keyExtractor={(i) => i.id} numColumns={3} columnWrapperStyle={{ gap: spacing.sm }} contentContainerStyle={{ gap: spacing.sm }}
        renderItem={({ item }) => {
          const img = item.media?.[0] || item.after;
          return (
            <Pressable onLongPress={() => remove(item.id)} style={styles.tile}>
              {img?.url ? <Image source={{ uri: img.thumbnailUrl || img.url }} style={StyleSheet.absoluteFill} /> : null}
            </Pressable>
          );
        }}
        ListEmptyComponent={<EmptyState title="No portfolio items yet" subtitle="Add photos of your past work to win more jobs." />}
      />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  addRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
  addText: { color: colors.primary, fontWeight: '700' },
  tile: { flex: 1 / 3, aspectRatio: 1, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.light },
});
