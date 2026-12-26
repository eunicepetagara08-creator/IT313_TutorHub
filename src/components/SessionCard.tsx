import React, { memo } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';

import type { TutorSession } from '@/types/tutoring';
import {
  useAppTheme,
  type ThemeColors,
} from '@/context/ThemeContext';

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
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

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

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      marginBottom: 16,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.border,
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
      color: colors.primary,
      fontSize: 12,
      fontWeight: '700',
      backgroundColor: colors.primarySoft,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 20,
    },
    seats: {
      color: colors.success,
      fontSize: 12,
      fontWeight: '600',
    },
    subject: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 5,
    },
    tutor: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 8,
    },
    description: {
      fontSize: 13,
      color: colors.muted,
      lineHeight: 20,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 14,
    },
    info: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.label,
    },
    room: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 6,
    },
    distanceContainer: {
      alignSelf: 'flex-start',
      backgroundColor: colors.primarySoft,
      paddingHorizontal: 11,
      paddingVertical: 7,
      borderRadius: 20,
      marginTop: 12,
    },
    distanceText: {
      color: colors.primaryDark,
      fontSize: 12,
      fontWeight: '700',
    },
  });
