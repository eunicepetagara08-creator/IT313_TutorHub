
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { sessions } from '@/data/sessions';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'BookSession'
>;

export default function BookSessionScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const session = sessions.find(
    (item) => item.id === sessionId,
  );

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');

  const [studentIdError, setStudentIdError] = useState('');
  const [topicError, setTopicError] = useState('');

  if (!session) {
    return (
      <View style={styles.container}>
        <Text>Session not found.</Text>
      </View>
    );
  }

  const handleBooking = () => {
    const validStudentId = /^\d{10}$/.test(studentId.trim());
    const validTopic = topic.trim().length >= 5;

    setStudentIdError(
      validStudentId ? '' : 'Student ID must contain exactly 10 digits.',
    );

    setTopicError(
      validTopic ? '' : 'Topic must contain at least 5 characters.',
    );

    if (!validStudentId || !validTopic) {
      return;
    }

    Alert.alert(
      'Booking Submitted!',
      `Your demo booking for ${session.subject} has been confirmed.`,
      [
        {
          text: 'OK',
          onPress: () => navigation.popToTop(),
        },
      ],
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Book a Session</Text>

      <Text style={styles.subtitle}>
        Complete the form to reserve your tutoring session.
      </Text>

      <View style={styles.sessionCard}>
        <Text style={styles.sessionLabel}>Selected Session</Text>
        <Text style={styles.sessionTitle}>{session.subject}</Text>
        <Text style={styles.sessionInfo}>
          {session.day} · {session.start_time} - {session.end_time}
        </Text>
        <Text style={styles.sessionInfo}>{session.room}</Text>
      </View>

      <Text style={styles.label}>Student ID</Text>

      <TextInput
        style={[
          styles.input,
          studentIdError ? styles.inputError : null,
        ]}
        placeholder="Enter your 10-digit Student ID"
        placeholderTextColor="#94A3B8"
        value={studentId}
        onChangeText={(value) => {
          setStudentId(value.replace(/\D/g, '').slice(0, 10));
          setStudentIdError('');
        }}
        keyboardType="number-pad"
        maxLength={10}
      />

      {studentIdError ? (
        <Text style={styles.error}>{studentIdError}</Text>
      ) : null}

      <Text style={styles.label}>Tutoring Topic</Text>

      <TextInput
        style={[
          styles.input,
          styles.topicInput,
          topicError ? styles.inputError : null,
        ]}
        placeholder="What topic do you need help with?"
        placeholderTextColor="#94A3B8"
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
        <Text style={styles.error}>{topicError}</Text>
      ) : null}

      <Pressable
        style={styles.submitButton}
        onPress={handleBooking}
      >
        <Text style={styles.submitButtonText}>
          Confirm Booking
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 22,
    paddingBottom: 40,
  },
  title: {
    fontSize: 27,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
    marginBottom: 25,
    lineHeight: 21,
  },
  sessionCard: {
    backgroundColor: '#EFF6FF',
    padding: 18,
    borderRadius: 15,
    marginBottom: 25,
  },
  sessionLabel: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  sessionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  sessionInfo: {
    color: '#475569',
    marginTop: 7,
    fontSize: 13,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 9,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 15,
    color: '#0F172A',
    fontSize: 14,
  },
  topicInput: {
    height: 120,
  },
  inputError: {
    borderColor: '#DC2626',
  },
  error: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 6,
  },
  submitButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    padding: 17,
    alignItems: 'center',
    marginTop: 28,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
