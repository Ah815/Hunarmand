import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import Card from './Card';
import Badge from './Badge';
import RatingStars from './RatingStars';
import { colors, spacing, typography, radius } from '../config/theme';
import { formatPKR, formatDistance, initials } from '../utils/formatters';

export default function VendorCard({ vendor, onPress }) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        {vendor.profilePhoto?.url ? <Image source={{ uri: vendor.profilePhoto.url }} style={styles.avatar} /> : (
          <View style={[styles.avatar, styles.avatarFallback]}><Text style={styles.avatarText}>{initials(vendor.name)}</Text></View>
        )}
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={typography.h3} numberOfLines={1}>{vendor.name}</Text>
            {vendor.verified ? <Badge label="Verified" tone="success" /> : null}
          </View>
          <Text style={typography.bodyMuted} numberOfLines={1}>{vendor.category?.name} · {vendor.experienceYears} yrs experience</Text>
          <View style={styles.metaRow}>
            <RatingStars rating={vendor.rating?.average} count={vendor.rating?.count} />
            <Text style={styles.dot}>·</Text>
            <Text style={typography.caption}>{vendor.completedJobs} jobs</Text>
            {vendor.distanceKm != null ? <><Text style={styles.dot}>·</Text><Text style={typography.caption}>{formatDistance(vendor.distanceKm)}</Text></> : null}
          </View>
        </View>
      </View>
      <View style={styles.footer}>
        <Text style={styles.price}>From {formatPKR(vendor.startingPrice)}</Text>
        {vendor.isOnline ? <Badge label="Online now" tone="success" /> : null}
      </View>
    </Card>
  );
}
const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  avatar: { width: 56, height: 56, borderRadius: radius.pill },
  avatarFallback: { backgroundColor: colors.light, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.primaryDark, fontWeight: '700', fontSize: 18 },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  dot: { color: colors.textMuted, marginHorizontal: 4 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  price: { fontWeight: '700', color: colors.primaryDark },
});
