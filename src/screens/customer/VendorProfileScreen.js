import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, FlatList } from 'react-native';
import ScreenContainer from '../../components/ScreenContainer';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import RatingStars from '../../components/RatingStars';
import Card from '../../components/Card';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { useApi } from '../../hooks/useApi';
import * as vendorsApi from '../../api/vendors';
import * as chatApi from '../../api/chat';
import { colors, spacing, typography, radius } from '../../config/theme';
import { formatPKR, initials } from '../../utils/formatters';

export default function VendorProfileScreen({ route, navigation }) {
  const { id } = route.params;
  const { data: vendor, loading, error, run } = useApi(() => vendorsApi.getVendor(id), [id]);
  useEffect(() => { run(); }, [run]);

  if (loading && !vendor) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={run} />;
  if (!vendor) return null;

  const openChat = async () => {
    // Direct-to-vendor chat needs a job context in the backend; for a first-contact chat we still open a
    // conversation scoped to browsing this vendor's profile via a lightweight "general inquiry" job is out of
    // scope here — customers reach chat naturally once they've posted a job or requested a fixed service.
    navigation.navigate('CreateJob', { targetVendorId: vendor.id, categoryId: vendor.category?.id });
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        {vendor.profilePhoto?.url ? <Image source={{ uri: vendor.profilePhoto.url }} style={styles.avatar} /> : (
          <View style={[styles.avatar, styles.avatarFallback]}><Text style={styles.avatarText}>{initials(vendor.name)}</Text></View>
        )}
        <Text style={typography.h1}>{vendor.name}</Text>
        <View style={styles.badgeRow}>
          {vendor.verified ? <Badge label="✓ Verified" tone="success" /> : null}
          {vendor.isOnline ? <Badge label="Online now" tone="accent" /> : null}
        </View>
        <View style={styles.statsRow}>
          <RatingStars rating={vendor.rating?.average} count={vendor.rating?.count} size={16} />
          <Text style={typography.bodyMuted}>{vendor.completedJobs} completed jobs · {vendor.experienceYears} yrs experience</Text>
        </View>
      </View>

      {vendor.bio ? <Text style={[typography.body, styles.bio]}>{vendor.bio}</Text> : null}
      {vendor.skills?.length ? (
        <View style={styles.skillsRow}>{vendor.skills.map((s) => <Badge key={s} label={s} />)}</View>
      ) : null}

      <View style={styles.ctaRow}>
        <Button title="Chat" variant="outline" onPress={openChat} fullWidth={false} style={{ flex: 1 }} />
        <Button title="Request service" onPress={() => navigation.navigate('CreateJob', { targetVendorId: vendor.id, categoryId: vendor.category?.id })} fullWidth={false} style={{ flex: 2 }} />
      </View>

      {vendor.services?.length > 0 && (
        <Section title="Fixed services">
          {vendor.services.map((s) => (
            <Card key={s.id} style={styles.serviceCard} onPress={() => navigation.navigate('CreateJob', { targetVendorId: vendor.id, serviceId: s.id, categoryId: vendor.category?.id })}>
              <Text style={typography.h3}>{s.title}</Text>
              <Text style={typography.bodyMuted} numberOfLines={2}>{s.description}</Text>
              <Text style={styles.price}>From {formatPKR(s.startingPrice)}</Text>
            </Card>
          ))}
        </Section>
      )}

      {vendor.portfolio?.length > 0 && (
        <Section title="Portfolio">
          <FlatList
            data={vendor.portfolio} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(p) => p.id}
            renderItem={({ item }) => {
              const img = item.media?.[0] || item.after;
              return img?.url ? <Image source={{ uri: img.thumbnailUrl || img.url }} style={styles.portfolioImg} /> : null;
            }}
            contentContainerStyle={{ gap: spacing.sm }}
          />
          <Text style={styles.seeAll} onPress={() => navigation.navigate('VendorPortfolio', { id: vendor.id })}>See all photos & videos →</Text>
        </Section>
      )}

      {vendor.reviews?.length > 0 && (
        <Section title={`Reviews (${vendor.rating?.count || 0})`}>
          {vendor.reviews.map((r) => (
            <Card key={r.id} style={styles.reviewCard}>
              <View style={styles.reviewTop}><Text style={typography.h3}>{r.customerName}</Text><RatingStars rating={r.rating} /></View>
              {r.comment ? <Text style={typography.bodyMuted}>{r.comment}</Text> : null}
            </Card>
          ))}
        </Section>
      )}
    </ScreenContainer>
  );
}
function Section({ title, children }) { return <View style={styles.section}><Text style={[typography.h3, styles.sectionTitle]}>{title}</Text>{children}</View>; }
const styles = StyleSheet.create({
  header: { alignItems: 'center', marginBottom: spacing.lg },
  avatar: { width: 88, height: 88, borderRadius: radius.pill, marginBottom: spacing.sm },
  avatarFallback: { backgroundColor: colors.light, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.primaryDark, fontWeight: '700', fontSize: 28 },
  badgeRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  statsRow: { alignItems: 'center', gap: 4, marginTop: spacing.sm },
  bio: { marginBottom: spacing.md },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  ctaRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  section: { marginBottom: spacing.lg },
  sectionTitle: { marginBottom: spacing.sm },
  serviceCard: { marginBottom: spacing.sm },
  price: { fontWeight: '700', color: colors.primaryDark, marginTop: spacing.xs },
  portfolioImg: { width: 120, height: 120, borderRadius: radius.md },
  seeAll: { color: colors.primary, fontWeight: '600', marginTop: spacing.sm },
  reviewCard: { marginBottom: spacing.sm },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
