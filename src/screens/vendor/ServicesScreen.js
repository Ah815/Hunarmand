import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import EmptyState from '../../components/EmptyState';
import * as vendorsApi from '../../api/vendors';
import { colors, spacing, typography } from '../../config/theme';
import { formatPKR } from '../../utils/formatters';

export default function ServicesScreen() {
  const [items, setItems] = useState([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: '', startingPrice: '', description: '' });
  const load = useCallback(() => { vendorsApi.listMyServices().then(setItems); }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const create = async () => {
    if (!form.title || !form.startingPrice) return;
    // categoryId defaults to the vendor's own category server-side is not implemented; pass along explicitly if available.
    await vendorsApi.createService({ categoryId: items[0]?.categoryId, title: form.title, startingPrice: Number(form.startingPrice), description: form.description });
    setAdding(false); setForm({ title: '', startingPrice: '', description: '' }); load();
  };
  const toggleActive = async (s) => { await vendorsApi.updateService(s.id, { isActive: !s.isActive }); load(); };

  return (
    <ScreenContainer>
      {items.map((s) => (
        <Card key={s.id} style={styles.card}>
          <View style={styles.row}>
            <Text style={typography.h3}>{s.title}</Text>
            <Switch value={s.isActive} onValueChange={() => toggleActive(s)} trackColor={{ true: colors.primary }} />
          </View>
          <Text style={typography.bodyMuted} numberOfLines={2}>{s.description}</Text>
          <Text style={styles.price}>From {formatPKR(s.startingPrice)}</Text>
        </Card>
      ))}
      {items.length === 0 && !adding ? <EmptyState title="No fixed services yet" subtitle="Add a service so customers can book it directly." /> : null}
      {adding ? (
        <Card style={styles.card}>
          <Input label="Title" value={form.title} onChangeText={(v) => setForm((f) => ({ ...f, title: v }))} />
          <Input label="Starting price (Rs.)" keyboardType="number-pad" value={form.startingPrice} onChangeText={(v) => setForm((f) => ({ ...f, startingPrice: v }))} />
          <Input label="Description" multiline numberOfLines={3} value={form.description} onChangeText={(v) => setForm((f) => ({ ...f, description: v }))} style={{ height: 80 }} />
          <Button title="Save service" onPress={create} />
        </Card>
      ) : (
        <Button title="+ Add a service" variant="outline" onPress={() => setAdding(true)} />
      )}
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({ card: { marginBottom: spacing.md }, row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, price: { fontWeight: '700', color: colors.primaryDark, marginTop: spacing.xs } });
