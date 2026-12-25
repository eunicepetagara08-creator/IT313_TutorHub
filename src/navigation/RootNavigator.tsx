
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AppNavigator from './AppNavigator';
import SessionDetailsScreen from '@/screens/SessionDetailsScreen';
import BookSessionScreen from '@/screens/BookSessionScreen';

import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MainTabs"
        component={AppNavigator}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="SessionDetails"
        component={SessionDetailsScreen}
        options={{ title: 'Session Details' }}
      />

      <Stack.Screen
        name="BookSession"
        component={BookSessionScreen}
        options={{
          title: 'Book Session',
          presentation: 'modal',
        }}
      />
    </Stack.Navigator>
  );
}
