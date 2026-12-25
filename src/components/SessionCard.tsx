import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';

import type { TutorSession } from '@/types/tutoring';

type SessionCardProps = {
  session: TutorSession;
  onPress: () => void;
};

export default function SessionCard({
  session,
  onPress,
}: SessionCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View
        style={[
          styles.colorBar,
          { backgroundColor: session.color },
        ]}
      />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.category}>
            {session.category}
          </Text>

          <Text style={styles.seats}>
            {session.seats} seats left
          </Text>
        </View>

        <Text style={styles.subject}>
          {session.subject}
        </Text>

        <Text style={styles.tutor}>
          Tutor: {session.tutor}
        </Text>

        <Text style={styles.description}>
          {session.description}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.info}>
          {session.day} · {session.start_time} - {session.end_time}
        </Text>

        <Text style={styles.room}>
          {session.room}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    elevation: 2,
  },
  colorBar: {
    height: 6,
    width: '100%',
  },
  content: {
    padding: 16,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  category: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  seats: {
    color: '#16A34A',
    fontSize: 12,
    fontWeight: '600',
  },
  subject: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 5,
  },
  tutor: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 14,
  },
  info: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  room: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 6,
  },
});