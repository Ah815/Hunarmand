import React, { useEffect, useState } from 'react';
import { View, Text, Image, FlatList, Pressable, StyleSheet, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import ScreenContainer from '../../components/ScreenContainer';
import LoadingState from '../../components/LoadingState';
import EmptyState from '../../components/EmptyState';
import * as vendorsApi from '../../api/vendors';
import { colors, spacing, typography, radius } from '../../config/theme';

const GAP = spacing.sm;

export default function VendorPortfolioScreen({ route }) {
  const { id } = route.params;
  const [items, setItems] = useState(null);
  const [viewing, setViewing] = useState(null);
  useEffect(() => { vendorsApi.getVendorPortfolio(id).then(setItems); }, [id]);

  if (!items) return <LoadingState />;

  const tiles = items.flatMap((item) => {
    if (item.type === 'before_after') return [{ item, image: item.after || item.before, label: 'Before & after' }];
    return (item.media || []).map((m) => ({ item, image: m, label: item.title }));
  });

  return (
    <ScreenContainer scroll={false}>
      {tiles.length === 0 ? <EmptyState title="No portfolio photos yet" /> : (
        <FlatList
          data={tiles} keyExtractor={(t, i) => String(i)} numColumns={3} columnWrapperStyle={{ gap: GAP }} contentContainerStyle={{ gap: GAP }}
          renderItem={({ item: tile }) => (
            <Pressable style={styles.tile} onPress={() => setViewing(tile)}>
              {tile.image?.url ? <Image source={{ uri: tile.image.thumbnailUrl || tile.image.url }} style={StyleSheet.absoluteFill} /> : null}
              {tile.item.type === 'video' ? <View style={styles.playBadge}><Icon name="play" size={14} color={colors.white} /></View> : null}
            </Pressable>
          )}
        />
      )}

      <Modal visible={Boolean(viewing)} transparent animationType="fade" onRequestClose={() => setViewing(null)}>
        <Pressable style={styles.overlay} onPress={() => setViewing(null)}>
          {viewing?.item.type === 'before_after' ? (
            <View style={styles.compareRow}>
              {viewing.item.before?.url ? <Image source={{ uri: viewing.item.before.url }} style={styles.compareImg} /> : null}
              {viewing.item.after?.url ? <Image source={{ uri: viewing.item.after.url }} style={styles.compareImg} /> : null}
            </View>
          ) : (
            viewing?.image?.url ? <Image source={{ uri: viewing.image.url }} style={styles.fullImg} resizeMode="contain" /> : null
          )}
          {viewing?.item.description ? <Text style={styles.caption}>{viewing.item.description}</Text> : null}
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({
  tile: { flex: 1 / 3, aspectRatio: 1, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.light },
  playBadge: { position: 'absolute', top: 6, right: 6, backgroundColor: colors.overlay, borderRadius: radius.pill, padding: 4 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  fullImg: { width: '100%', height: '80%' },
  compareRow: { flexDirection: 'row', gap: spacing.sm, width: '100%', height: '70%' },
  compareImg: { flex: 1, borderRadius: radius.md },
  caption: { color: colors.white, marginTop: spacing.md, textAlign: 'center' },
});
