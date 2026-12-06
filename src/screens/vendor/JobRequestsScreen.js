import React, { useCallback } from 'react';
import { FlatList } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import ScreenContainer from '../../components/ScreenContainer';
import JobCard from '../../components/JobCard';
import EmptyState from '../../components/EmptyState';
import { fetchNearbyJobs, selectNearbyJobs } from '../../redux/slices/jobSlice';

export default function JobRequestsScreen({ navigation }) {
  const dispatch = useDispatch();
  const jobs = useSelector(selectNearbyJobs);
  const load = useCallback(() => dispatch(fetchNearbyJobs({})), [dispatch]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <ScreenContainer scroll={false}>
      <FlatList
        data={jobs} keyExtractor={(j) => j.id} onRefresh={load} refreshing={false}
        renderItem={({ item }) => <JobCard job={item} onPress={() => navigation.navigate('JobRequestDetail', { id: item.id })} />}
        ListEmptyComponent={<EmptyState title="No job requests nearby" subtitle="New requests in your service area will show up here." />}
      />
    </ScreenContainer>
  );
}
