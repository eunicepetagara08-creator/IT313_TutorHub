import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useSessions } from '@/hooks/useSessions';
import {
  useCreateBooking,
  useBookings,
} from '@/hooks/useBookings';

import { hasConflict } from '@/utils/hasConflict';

import type { RootStackParamList } from '@/navigation/types';
import {
  useAppTheme,
  type ThemeColors,
} from '@/context/ThemeContext';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'BookSession'
>;

export default function BookSessionScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const { data: sessions = [] } = useSessions();

  const {
    data: bookings = [],
    isLoading: bookingsLoading,
  } = useBookings();

  const session = sessions.find(
    (item) => item.id === sessionId
  );

  const createBooking = useCreateBooking();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');

  const [studentIdError, setStudentIdError] = useState('');
  const [topicError, setTopicError] = useState('');

  // Remember whether the student has chosen to book anyway.
  const [bookAnyway, setBookAnyway] = useState(false);

  // Find sessions that the current student has already booked.
  // Exclude the selected session itself.
  const bookedSessions = sessions.filter((existingSession) => {
    if (existingSession.id === sessionId) {
      return false;
    }

    return bookings.some(
      (booking) => booking.session_id === existingSession.id
    );
  });

  // Find the first overlapping session.
  const conflict = session
    ? hasConflict(session, bookedSessions)
    : null;

  const handleBooking = async () => {
    const validStudentId = /^\d{10}$/.test(studentId.trim());
    const validTopic = topic.trim().length >= 5;

    setStudentIdError(
      validStudentId
        ? ''
        : 'Student ID must contain exactly 10 digits.'
    );

    setTopicError(
      validTopic
        ? ''
        : 'Topic must contain at least 5 characters.'
    );

    if (!validStudentId || !validTopic) {
      return;
    }

    // Wait for the student's bookings before checking conflicts.
    if (bookingsLoading) {
      Alert.alert(
        'Please Wait',
        'TutorHub is checking your existing bookings.'
      );
      return;
    }

    // First tap displays the conflict warning.
    // Second tap allows the student to continue.
    if (conflict && !bookAnyway) {
      setBookAnyway(true);
      return;
    }

    try {
      await createBooking.mutateAsync({
        sessionId,
        studentId: studentId.trim(),
        topic: topic.trim(),
      });

      Alert.alert(
        'Booking Successful!',
        `You have successfully booked ${
          session?.subject ?? 'this session'
        }.`,
        [
          {
            text: 'OK',
            onPress: () => navigation.popToTop(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Booking Failed',
        error instanceof Error
          ? error.message
          : 'Please try again.'
      );
    }
  };

  if (!session) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>
          Session not found.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>
        Book a Session
      </Text>

      <Text style={styles.subtitle}>
        Complete the form to reserve your tutoring session.
      </Text>

      <View style={styles.sessionCard}>
        <Text style={styles.sessionLabel}>
          Selected Session
        </Text>

        <Text style={styles.sessionTitle}>
          {session.subject}
        </Text>

        <Text style={styles.sessionInfo}>
          {session.day} · {session.start_time} - {session.end_time}
        </Text>

        <Text style={styles.sessionInfo}>
          {session.room}
        </Text>
      </View>

      {/* Schedule conflict warning */}
      {conflict && (
        <View style={styles.conflictCard}>
          <Text style={styles.conflictTitle}>
            Schedule Conflict Detected!
          </Text>

          <Text style={styles.conflictMessage}>
            You already booked another tutoring session that overlaps
            with this schedule.
          </Text>

          <Text style={styles.conflictSubject}>
            {conflict.subject}
          </Text>

          <Text style={styles.conflictSchedule}>
            {conflict.day} · {conflict.start_time} - {conflict.end_time}
          </Text>

          <Text style={styles.conflictRoom}>
            Room: {conflict.room}
          </Text>

          <Text style={styles.conflictHint}>
            Please review your schedule before continuing.
          </Text>
        </View>
      )}

      <Text style={styles.label}>
        Student ID
      </Text>

      <TextInput
        style={[
          styles.input,
          studentIdError ? styles.inputError : null,
        ]}
        placeholder="Enter your 10-digit Student ID"
        placeholderTextColor={colors.muted}
        value={studentId}
        onChangeText={(value) => {
          setStudentId(
            value.replace(/\D/g, '').slice(0, 10)
          );
          setStudentIdError('');
        }}
        keyboardType="number-pad"
        maxLength={10}
      />

      {studentIdError ? (
        <Text style={styles.error}>
          {studentIdError}
        </Text>
      ) : null}

      <Text style={styles.label}>
        Tutoring Topic
      </Text>

      <TextInput
        style={[
          styles.input,
          styles.topicInput,
          topicError ? styles.inputError : null,
        ]}
        placeholder="What topic do you need help with?"
        placeholderTextColor={colors.muted}
        value={topic}
        onChangeText={(value) => {
          setTopic(value);
          setTopicError('');
        }}
        multiline
        textAlignVertical="top"
        maxLength={300}
      />

      {topicError ? (
        <Text style={styles.error}>
          {topicError}
        </Text>
      ) : null}

      <Pressable
        style={[
          styles.submitButton,
          createBooking.isPending && styles.disabledButton,
        ]}
        onPress={handleBooking}
        disabled={createBooking.isPending}
      >
        {createBooking.isPending ? (
          <ActivityIndicator color={colors.primaryText} />
        ) : (
          <Text style={styles.submitButtonText}>
            {conflict
              ? bookAnyway
                ? 'Book Anyway'
                : 'Review Conflict'
              : 'Confirm Booking'}
          </Text>
        )}
      </Pressable>

      {conflict && bookAnyway && (
        <Text style={styles.warningNote}>
          You can proceed despite the schedule conflict.
        </Text>
      )}
    </ScrollView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: 22,
      paddingBottom: 40,
    },
    title: {
      fontSize: 27,
      fontWeight: '800',
      color: colors.text,
    },
    subtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 8,
      marginBottom: 25,
      lineHeight: 21,
    },
    sessionCard: {
      backgroundColor: colors.primarySoft,
      padding: 18,
      borderRadius: 15,
      marginBottom: 20,
    },
    sessionLabel: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '700',
      marginBottom: 8,
    },
    sessionTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
    },
    sessionInfo: {
      color: colors.label,
      marginTop: 7,
      fontSize: 13,
    },
    conflictCard: {
      backgroundColor: colors.dangerSurface,
      borderWidth: 1,
      borderColor: colors.dangerBorder,
      padding: 16,
      borderRadius: 13,
      marginBottom: 20,
    },
    conflictTitle: {
      color: colors.dangerStrong,
      fontSize: 16,
      fontWeight: '800',
      marginBottom: 8,
    },
    conflictMessage: {
      color: colors.dangerStrong,
      fontSize: 13,
      lineHeight: 20,
      marginBottom: 12,
    },
    conflictSubject: {
      color: colors.dangerStrong,
      fontWeight: '800',
      fontSize: 15,
    },
    conflictSchedule: {
      color: colors.dangerStrong,
      fontSize: 13,
      marginTop: 5,
    },
    conflictRoom: {
      color: colors.dangerStrong,
      fontSize: 13,
      marginTop: 5,
    },
    conflictHint: {
      color: colors.dangerStrong,
      fontSize: 12,
      marginTop: 12,
      fontWeight: '600',
    },
    label: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.label,
      marginBottom: 9,
      marginTop: 12,
    },
    input: {
      backgroundColor: colors.input,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 15,
      color: colors.text,
      fontSize: 14,
    },
    topicInput: {
      height: 120,
    },
    inputError: {
      borderColor: colors.danger,
    },
    error: {
      color: colors.danger,
      fontSize: 12,
      marginTop: 6,
    },
    submitButton: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 17,
      alignItems: 'center',
      marginTop: 28,
    },
    disabledButton: {
      opacity: 0.6,
    },
    submitButtonText: {
      color: colors.primaryText,
      fontWeight: '700',
      fontSize: 15,
    },
    warningNote: {
      color: colors.warningText,
      textAlign: 'center',
      fontSize: 12,
      marginTop: 10,
    },
  });
