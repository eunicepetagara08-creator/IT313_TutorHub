
import type { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabParamList = {
  Sessions: undefined;
  Bookings: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  SessionDetails: {
    sessionId: string;
  };
  BookSession: {
    sessionId: string;
  };
};
