import React, { useState } from 'react';

import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';

import * as Location from 'expo-location';

import {
  useBookings,
  useCancelBooking,
  useCheckInBooking,
} from '@/hooks/useBookings';

import { useSessions } from '@/hooks/useSessions';

import { distanceM } from '@/utils/distance';

import {
  requestNotificationPermission,
  scheduleSessionReminder,
  cancelSessionReminder,
} from '@/services/reminderNotifications';

import {
  useAppTheme,
  type ThemeColors,
} from '@/context/ThemeContext';

const CHECK_IN_RADIUS = 200;

export default function BookingsScreen() {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const {
    data: bookings = [],
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useBookings();

  const { data: sessions = [] } = useSessions();

  const cancelBooking = useCancelBooking();
  const checkInBooking = useCheckInBooking();

  // Store scheduled reminder IDs for this screen.
  const [reminders, setReminders] = useState<
    Record<number, string>
  >({});

  // Cancel a booking.
  const handleCancel = (
    bookingId: number,
    subject: string
  ) => {
    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel ${subject}?`,
      [
        {
          text: 'Keep Booking',
          style: 'cancel',
        },
        {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelBooking.mutateAsync(bookingId);

              // Cancel its reminder too, if one exists.
              const reminderId = reminders[bookingId];

              if (reminderId) {
                await cancelSessionReminder(reminderId);

                setReminders((previous) => {
                  const updated = { ...previous };
                  delete updated[bookingId];
                  return updated;
                });
              }

              Alert.alert(
                'Success',
                'Your booking has been cancelled.'
              );
            } catch (err) {
              Alert.alert(
                'Error',
                err instanceof Error
                  ? err.message
                  : 'Unable to cancel your booking.'
              );
            }
          },
        },
      ]
    );
  };

  // Check in using the phone's GPS location.
  const handleCheckIn = async (
    bookingId: number,
    sessionLatitude: number,
    sessionLongitude: number,
    subject: string
  ) => {
    try {
      if (
        !Number.isFinite(sessionLatitude) ||
        !Number.isFinite(sessionLongitude)
      ) {
        Alert.alert(
          'Location Unavailable',
          'The tutoring room coordinates are missing or invalid.'
        );
        return;
      }

      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        Alert.alert(
          'Location Permission Required',
          'Please allow location access to verify that you are within 200 meters of the tutoring room.'
        );
        return;
      }

      const currentLocation =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

      const distance = distanceM(
        currentLocation.coords.latitude,
        currentLocation.coords.longitude,
        sessionLatitude,
        sessionLongitude
      );

      const roundedDistance = Math.round(distance);

      if (distance > CHECK_IN_RADIUS) {
        Alert.alert(
          'Too Far Away',
          `You are approximately ${roundedDistance} meters away from ${subject}.\n\nYou must be within 200 meters of the tutoring room to check in.`
        );
        return;
      }

      await checkInBooking.mutateAsync(bookingId);

      Alert.alert(
        'Check-in Successful!',
        `You are approximately ${roundedDistance} meters from the tutoring room.\n\nYour attendance has been recorded.`
      );
    } catch (err) {
      Alert.alert(
        'Check-in Failed',
        err instanceof Error
          ? err.message
          : 'Unable to verify your location. Please try again.'
      );
    }
  };

  // Set or cancel a session reminder.
  const handleReminder = async (
    bookingId: number,
    subject: string,
    room: string
  ) => {
    try {
      const existingReminder = reminders[bookingId];

      // Second tap cancels the reminder.
      if (existingReminder) {
        await cancelSessionReminder(existingReminder);

        setReminders((previous) => {
          const updated = { ...previous };
          delete updated[bookingId];
          return updated;
        });

        Alert.alert(
          'Reminder Cancelled',
          'Your tutoring reminder has been cancelled.'
        );

        return;
      }

      // Ask permission when the button is tapped.
      const permissionGranted =
        await requestNotificationPermission();

      if (!permissionGranted) {
        Alert.alert(
          'Permission Required',
          'Please allow notifications to receive tutoring reminders.'
        );
        return;
      }

      const notificationId =
        await scheduleSessionReminder(subject, room);

      setReminders((previous) => ({
        ...previous,
        [bookingId]: notificationId,
      }));

      Alert.alert(
        'Reminder Set!',
        `You will receive a reminder for ${subject} in 5 seconds.`
      );
    } catch (err) {
      Alert.alert(
        'Reminder Error',
        err instanceof Error
          ? err.message
          : 'Unable to schedule your reminder.'
      );
    }
  };

  // Loading screen.
  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />
        <Text style={styles.muted}>
          Loading your bookings...
        </Text>
      </View>
    );
  }

  // Error screen.
  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          Unable to load your bookings.
        </Text>

        <Text style={styles.muted}>
          {error instanceof Error
            ? error.message
            : 'Please try again.'}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => refetch()}
        >
          <Text style={styles.buttonText}>
            Retry
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        My Bookings
      </Text>

      <Text style={styles.subtitle}>
        {bookings.length}{' '}
        {bookings.length === 1 ? 'booking' : 'bookings'} found
      </Text>

      <FlatList
        data={bookings}
        keyExtractor={(item) => String(item.id)}
        refreshing={isRefetching}
        onRefresh={() => refetch()}
        contentContainerStyle={
          bookings.length === 0
            ? styles.emptyContainer
            : styles.list
        }
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyTitle}>
              No Bookings Yet
            </Text>

            <Text style={styles.muted}>
              Your tutoring reservations will appear here.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const session = sessions.find(
            (s) => s.id === item.session_id
          );

          return (
            <View style={styles.card}>
              <Text style={styles.subject}>
                {session?.subject ?? 'Tutoring Session'}
              </Text>

              <Text style={styles.detail}>
                Tutor: {session?.tutor ?? 'Unavailable'}
              </Text>

              <Text style={styles.detail}>
                Schedule: {session?.day ?? 'N/A'} ·{' '}
                {session?.start_time ?? ''} -{' '}
                {session?.end_time ?? ''}
              </Text>

              <Text style={styles.detail}>
                Room: {session?.room ?? 'N/A'}
              </Text>

              <Text style={styles.detail}>
                Student ID: {item.student_id}
              </Text>

              <Text style={styles.detail}>
                Topic: {item.topic}
              </Text>

              {/* Booking status */}
              <View
                style={[
                  styles.status,
                  item.checked_in && styles.checkedInStatus,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    item.checked_in && styles.checkedInText,
                  ]}
                >
                  {item.checked_in ? 'Checked In' : 'Booked'}
                </Text>
              </View>

              {/* GPS Check-in button */}
              {!item.checked_in && (
                <Pressable
                  style={[
                    styles.checkInButton,
                    (checkInBooking.isPending || !session) &&
                      styles.disabled,
                  ]}
                  disabled={
                    checkInBooking.isPending || !session
                  }
                  onPress={() => {
                    if (!session) {
                      Alert.alert(
                        'Session Unavailable',
                        'Unable to find the tutoring room coordinates.'
                      );
                      return;
                    }

                    handleCheckIn(
                      item.id,
                      session.lat,
                      session.lng,
                      session.subject
                    );
                  }}
                >
                  <Text style={styles.checkInText}>
                    {checkInBooking.isPending
                      ? 'Checking In...'
                      : 'Check In'}
                  </Text>
                </Pressable>
              )}

              {/* Reminder button */}
              <Pressable
                style={styles.reminderButton}
                onPress={() =>
                  handleReminder(
                    item.id,
                    session?.subject ?? 'Tutoring Session',
                    session?.room ?? 'your tutoring room'
                  )
                }
              >
                <Text style={styles.reminderText}>
                  {reminders[item.id]
                    ? 'Cancel Reminder'
                    : 'Remind Me'}
                </Text>
              </Pressable>

              {/* Cancel booking button */}
              <Pressable
                style={[
                  styles.cancelButton,
                  cancelBooking.isPending && styles.disabled,
                ]}
                disabled={cancelBooking.isPending}
                onPress={() =>
                  handleCancel(
                    item.id,
                    session?.subject ?? 'this session'
                  )
                }
              >
                <Text style={styles.cancelText}>
                  Cancel Booking
                </Text>
              </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 20,
    },
    title: {
      fontSize: 27,
      fontWeight: '800',
      color: colors.text,
      marginTop: 15,
    },
    subtitle: {
      color: colors.textSecondary,
      marginTop: 6,
      marginBottom: 20,
    },
    list: {
      paddingBottom: 30,
    },
    emptyContainer: {
      flexGrow: 1,
      justifyContent: 'center',
    },
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 25,
      backgroundColor: colors.background,
    },
    emptyTitle: {
      fontSize: 19,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    muted: {
      color: colors.textSecondary,
      marginTop: 8,
      textAlign: 'center',
    },
    error: {
      color: colors.danger,
      fontWeight: '700',
    },
    card: {
      backgroundColor: colors.card,
      padding: 18,
      borderRadius: 15,
      marginBottom: 15,
      borderWidth: 1,
      borderColor: colors.border,
    },
    subject: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 10,
    },
    detail: {
      fontSize: 13,
      color: colors.label,
      marginBottom: 7,
    },
    status: {
      alignSelf: 'flex-start',
      backgroundColor: colors.surfaceAlt,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      marginTop: 8,
    },
    statusText: {
      color: colors.primaryDark,
      fontWeight: '700',
      fontSize: 12,
    },
    checkedInStatus: {
      backgroundColor: colors.successSurface,
    },
    checkedInText: {
      color: colors.success,
    },
    checkInButton: {
      backgroundColor: colors.primary,
      padding: 13,
      borderRadius: 10,
      alignItems: 'center',
      marginTop: 15,
    },
    checkInText: {
      color: colors.primaryText,
      fontWeight: '700',
    },
    reminderButton: {
      backgroundColor: colors.primarySoft,
      padding: 13,
      borderRadius: 10,
      alignItems: 'center',
      marginTop: 10,
    },
    reminderText: {
      color: colors.warningText,
      fontWeight: '700',
    },
    cancelButton: {
      backgroundColor: colors.dangerSurface,
      padding: 13,
      borderRadius: 10,
      alignItems: 'center',
      marginTop: 10,
    },
    cancelText: {
      color: colors.danger,
      fontWeight: '700',
    },
    disabled: {
      opacity: 0.5,
    },
    retryButton: {
      backgroundColor: colors.primary,
      padding: 13,
      borderRadius: 10,
      marginTop: 15,
    },
    buttonText: {
      color: colors.primaryText,
      fontWeight: '700',
    },
  });
