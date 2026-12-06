import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Feather';
import { useSelector } from 'react-redux';
import HomeScreen from '../screens/customer/HomeScreen';
import VendorResultsScreen from '../screens/customer/VendorResultsScreen';
import MyBookingsScreen from '../screens/customer/MyBookingsScreen';
import ChatListScreen from '../screens/shared/ChatListScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import { colors } from '../config/theme';
import { selectUnreadTotal } from '../redux/slices/chatSlice';

const Tab = createBottomTabNavigator();
const ICONS = { Home: 'home', Explore: 'search', Bookings: 'calendar', Messages: 'message-circle', Profile: 'user' };

export default function CustomerTabs() {
  const unread = useSelector(selectUnreadTotal);
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.textMuted,
      tabBarIcon: ({ color, size }) => <Icon name={ICONS[route.name]} color={color} size={size} />,
      tabBarBadge: route.name === 'Messages' && unread > 0 ? unread : undefined,
    })}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Explore" component={VendorResultsScreen} initialParams={{ mode: 'explore' }} />
      <Tab.Screen name="Bookings" component={MyBookingsScreen} />
      <Tab.Screen name="Messages" component={ChatListScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
