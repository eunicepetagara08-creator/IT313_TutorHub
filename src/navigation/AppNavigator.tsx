
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import SessionsScreen from '@/screens/SessionsScreen';
import BookingsScreen from '@/screens/BookingsScreen';
import ProfileScreen from '@/screens/ProfileScreen';

import { useBookings } from '@/hooks/useBookings';

import type { MainTabParamList } from './types';
import { useAppTheme } from '@/context/ThemeContext';

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function AppNavigator() {
  const { data: bookings = [] } = useBookings();
  const { colors } = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: React.ComponentProps<typeof Ionicons>['name'];

          if (route.name === 'Sessions') {
            iconName = 'book-outline';
          } else if (route.name === 'Bookings') {
            iconName = 'calendar-outline';
          } else {
            iconName = 'person-outline';
          }

          return (
            <Ionicons name={iconName} size={size} color={color} />
          );
        },
      })}
    >
      <Tab.Screen
        name="Sessions"
        component={SessionsScreen}
      />

      <Tab.Screen
        name="Bookings"
        component={BookingsScreen}
        options={{
          tabBarBadge:
            bookings.length > 0 ? bookings.length : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.primary,
            color: colors.primaryText,
            fontSize: 11,
          },
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
}
