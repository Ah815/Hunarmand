import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import ScreenContainer from '../../components/ScreenContainer';
import Input from '../../components/Input';
import Button from '../../components/Button';
import * as bookingsApi from '../../api/bookings';
import { colors, spacing, typography } from '../../config/theme';

export default function ReviewScreen({ route, navigation }) {
  const { id } = route.params;
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    setSubmitting(true);
    try { await bookingsApi.submitReview(id, { rating, comment }); navigation.popToTop(); }
    finally { setSubmitting(false); }
  };

  return (
    <ScreenContainer>
      <Text style={typography.h1}>How was the service?</Text>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} onPress={() => setRating(n)} hitSlop={8}>
            <Icon name="star" size={36} color={n <= rating ? colors.accent : colors.border} />
          </Pressable>
        ))}
      </View>
      <Input label="Leave a comment (optional)" placeholder="Share details of your experience" multiline numberOfLines={4} value={comment} onChangeText={setComment} style={{ height: 100 }} />
      <Button title="Submit review" onPress={onSubmit} loading={submitting} />
    </ScreenContainer>
  );
}
const styles = StyleSheet.create({ stars: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md, marginVertical: spacing.xl } });
