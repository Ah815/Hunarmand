import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CustomerTabs from './CustomerTabs';
import VendorProfileScreen from '../screens/customer/VendorProfileScreen';
import VendorPortfolioScreen from '../screens/customer/VendorPortfolioScreen';
import CreateJobScreen from '../screens/customer/CreateJobScreen';
import JobDetailsScreen from '../screens/customer/JobDetailsScreen';
import BookingSummaryScreen from '../screens/customer/BookingSummaryScreen';
import PaymentMethodScreen from '../screens/customer/PaymentMethodScreen';
import PaymentProcessingScreen from '../screens/customer/PaymentProcessingScreen';
import BookingDetailsScreen from '../screens/customer/BookingDetailsScreen';
import TrackingScreen from '../screens/customer/TrackingScreen';
import CompletionReviewScreen from '../screens/customer/CompletionReviewScreen';
import ReviewScreen from '../screens/customer/ReviewScreen';
import RaiseDisputeScreen from '../screens/customer/RaiseDisputeScreen';
import AddressesScreen from '../screens/customer/AddressesScreen';
import PaymentHistoryScreen from '../screens/customer/PaymentHistoryScreen';
import MyDisputesScreen from '../screens/shared/MyDisputesScreen';
import DisputeDetailScreen from '../screens/shared/DisputeDetailScreen';
import SettingsScreen from '../screens/shared/SettingsScreen';
import HelpSupportScreen from '../screens/shared/HelpSupportScreen';
import ChatRoomScreen from '../screens/shared/ChatRoomScreen';
import NotificationsScreen from '../screens/shared/NotificationsScreen';
import { colors } from '../config/theme';

const Stack = createNativeStackNavigator();
export default function CustomerStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.white }, headerTintColor: colors.text, headerShadowVisible: false, headerTitleStyle: { fontWeight: '700' } }}>
      <Stack.Screen name="CustomerTabs" component={CustomerTabs} options={{ headerShown: false }} />
      <Stack.Screen name="VendorProfile" component={VendorProfileScreen} options={{ title: '' }} />
      <Stack.Screen name="VendorPortfolio" component={VendorPortfolioScreen} options={{ title: 'Portfolio' }} />
      <Stack.Screen name="CreateJob" component={CreateJobScreen} options={{ title: 'Describe the job' }} />
      <Stack.Screen name="JobDetails" component={JobDetailsScreen} options={{ title: 'Compare quotes' }} />
      <Stack.Screen name="BookingSummary" component={BookingSummaryScreen} options={{ title: 'Confirm booking' }} />
      <Stack.Screen name="PaymentMethod" component={PaymentMethodScreen} options={{ title: 'Payment method' }} />
      <Stack.Screen name="PaymentProcessing" component={PaymentProcessingScreen} options={{ title: 'Payment', headerBackVisible: false }} />
      <Stack.Screen name="BookingDetails" component={BookingDetailsScreen} options={{ title: 'Booking' }} />
      <Stack.Screen name="Tracking" component={TrackingScreen} options={{ title: 'Track vendor' }} />
      <Stack.Screen name="CompletionReview" component={CompletionReviewScreen} options={{ title: 'Review completion' }} />
      <Stack.Screen name="Review" component={ReviewScreen} options={{ title: 'Rate your vendor' }} />
      <Stack.Screen name="RaiseDispute" component={RaiseDisputeScreen} options={{ title: 'Raise a dispute' }} />
      <Stack.Screen name="Addresses" component={AddressesScreen} options={{ title: 'My addresses' }} />
      <Stack.Screen name="PaymentHistory" component={PaymentHistoryScreen} options={{ title: 'Payment history' }} />
      <Stack.Screen name="MyDisputes" component={MyDisputesScreen} options={{ title: 'My disputes' }} />
      <Stack.Screen name="DisputeDetail" component={DisputeDetailScreen} options={{ title: 'Dispute' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name="HelpSupport" component={HelpSupportScreen} options={{ title: 'Help & support' }} />
      <Stack.Screen name="ChatRoom" component={ChatRoomScreen} options={({ route }) => ({ title: route.params?.otherName || 'Chat' })} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
    </Stack.Navigator>
  );
}
