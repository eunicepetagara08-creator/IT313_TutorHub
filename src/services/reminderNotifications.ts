
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Request permission without manually creating a channel.
// Expo Go can use its default notification channel.
export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const current = await Notifications.getPermissionsAsync();

    if (current.granted) {
      return true;
    }

    const requested =
      await Notifications.requestPermissionsAsync();

    return requested.granted;
  } catch (error) {
    console.error('Notification permission error:', error);
    return false;
  }
}

// Schedule a local notification after five seconds.
export async function scheduleSessionReminder(
  subject: string,
  room: string
): Promise<string> {
  const notificationId =
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `TutorHub Reminder: ${subject}`,
        body: `Your tutoring session is at ${room}. Get ready!`,
        sound: 'default',
        data: { subject, room },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
        ...(Platform.OS === 'android'
          ? { channelId: 'miscellaneous' }
          : {}),
      },
    });

  return notificationId;
}

// Cancel a scheduled notification.
export async function cancelSessionReminder(
  notificationId: string
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(
    notificationId
  );
}
