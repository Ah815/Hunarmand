import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Feather';
import { useSelector } from 'react-redux';
import VendorDashboardScreen from '../screens/vendor/VendorDashboardScreen';
import JobRequestsScreen from '../screens/vendor/JobRequestsScreen';
import ChatListScreen from '../screens/shared/ChatListScreen';
import EarningsScreen from '../screens/vendor/EarningsScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import { colors } from '../config/theme';
import { selectUnreadTotal } from '../redux/slices/chatSlice';

const Tab = createBottomTabNavigator();
const ICONS = { Dashboard: 'grid', Jobs: 'briefcase', Messages: 'message-circle', Earnings: 'dollar-sign', Profile: 'user' };

export default function VendorTabs() {
  const unread = useSelector(selectUnreadTotal);
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.textMuted,
      tabBarIcon: ({ color, size }) => <Icon name={ICONS[route.name]} color={color} size={size} />,
      tabBarBadge: route.name === 'Messages' && unread > 0 ? unread : undefined,
    })}>
      <Tab.Screen name="Dashboard" component={VendorDashboardScreen} />
      <Tab.Screen name="Jobs" component={JobRequestsScreen} />
      <Tab.Screen name="Messages" component={ChatListScreen} />
      <Tab.Screen name="Earnings" component={EarningsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
