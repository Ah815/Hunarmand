import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import VendorTabs from './VendorTabs';
import JobRequestDetailScreen from '../screens/vendor/JobRequestDetailScreen';
import SubmitQuoteScreen from '../screens/vendor/SubmitQuoteScreen';
import ActiveJobScreen from '../screens/vendor/ActiveJobScreen';
import CompletionProofScreen from '../screens/vendor/CompletionProofScreen';
import PortfolioScreen from '../screens/vendor/PortfolioScreen';
import VendorProfileEditScreen from '../screens/vendor/VendorProfileEditScreen';
import VerificationScreen from '../screens/vendor/VerificationScreen';
import ServicesScreen from '../screens/vendor/ServicesScreen';
import PayoutAccountScreen from '../screens/vendor/PayoutAccountScreen';
import MyDisputesScreen from '../screens/shared/MyDisputesScreen';
import DisputeDetailScreen from '../screens/shared/DisputeDetailScreen';
import SettingsScreen from '../screens/shared/SettingsScreen';
import HelpSupportScreen from '../screens/shared/HelpSupportScreen';
import ChatRoomScreen from '../screens/shared/ChatRoomScreen';
import NotificationsScreen from '../screens/shared/NotificationsScreen';
import { colors } from '../config/theme';

const Stack = createNativeStackNavigator();
export default function VendorStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.white }, headerTintColor: colors.text, headerShadowVisible: false, headerTitleStyle: { fontWeight: '700' } }}>
      <Stack.Screen name="VendorTabs" component={VendorTabs} options={{ headerShown: false }} />
      <Stack.Screen name="JobRequestDetail" component={JobRequestDetailScreen} options={{ title: 'Job request' }} />
      <Stack.Screen name="SubmitQuote" component={SubmitQuoteScreen} options={{ title: 'Send a quote' }} />
      <Stack.Screen name="ActiveJob" component={ActiveJobScreen} options={{ title: 'Active job' }} />
      <Stack.Screen name="CompletionProof" component={CompletionProofScreen} options={{ title: 'Upload proof' }} />
      <Stack.Screen name="Portfolio" component={PortfolioScreen} options={{ title: 'Portfolio' }} />
      <Stack.Screen name="Services" component={ServicesScreen} options={{ title: 'My services' }} />
      <Stack.Screen name="VendorProfileEdit" component={VendorProfileEditScreen} options={{ title: 'Edit profile' }} />
      <Stack.Screen name="Verification" component={VerificationScreen} options={{ title: 'Get verified' }} />
      <Stack.Screen name="PayoutAccount" component={PayoutAccountScreen} options={{ title: 'Payout account' }} />
      <Stack.Screen name="MyDisputes" component={MyDisputesScreen} options={{ title: 'My disputes' }} />
      <Stack.Screen name="DisputeDetail" component={DisputeDetailScreen} options={{ title: 'Dispute' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name="HelpSupport" component={HelpSupportScreen} options={{ title: 'Help & support' }} />
      <Stack.Screen name="ChatRoom" component={ChatRoomScreen} options={({ route }) => ({ title: route.params?.otherName || 'Chat' })} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
    </Stack.Navigator>
  );
}
