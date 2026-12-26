
import React, { memo } from 'react';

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
  distance?: number | null;
};

function SessionCard({
  session,
  onPress,
  distance,
}: SessionCardProps) {
  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
    >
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

        {/* Display distance when Nearest First is active */}
        {distance !== undefined && distance !== null && (
          <View style={styles.distanceContainer}>
            <Text style={styles.distanceText}>
              📍 {distance < 1000
                ? `${Math.round(distance)} m away`
                : `${(distance / 1000).toFixed(2)} km away`}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

export default memo(SessionCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F1DCE2',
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
    color: '#C83255',
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: '#FFF0F3',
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
    color: '#29232A',
    marginBottom: 5,
  },
  tutor: {
    fontSize: 14,
    color: '#82747A',
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: '#A99BA0',
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1DCE2',
    marginVertical: 14,
  },
  info: {
    fontSize: 12,
    fontWeight: '600',
    color: '#55464C',
  },
  room: {
    fontSize: 12,
    color: '#A99BA0',
    marginTop: 6,
  },
  distanceContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF0F3',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 12,
  },
  distanceText: {
    color: '#A52445',
    fontSize: 12,
    fontWeight: '700',
  },
});
