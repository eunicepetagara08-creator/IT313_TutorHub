import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useSession } from '@/hooks/useSession';
import type { RootStackParamList } from '@/navigation/types';
import {
  useAppTheme,
  type ThemeColors,
} from '@/context/ThemeContext';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

type SessionDetailsStyles = ReturnType<typeof createStyles>;

export default function SessionDetailsScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  const {
    data: session,
    isLoading,
    isError,
    refetch,
  } = useSession(sessionId);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.statusText}>
          Loading session details...
        </Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>
          Unable to load session
        </Text>

        <Text style={styles.statusText}>
          Please check your connection and try again.
        </Text>

        <Pressable
          style={styles.bookButton}
          onPress={() => refetch()}
        >
          <Text style={styles.bookButtonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Session not found</Text>

        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const handleBooking = () => {
    if (session.seats <= 0) {
      Alert.alert('Unavailable', 'No seats are available.');
      return;
    }

    navigation.navigate('BookSession', {
      sessionId: session.id,
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View
        style={[
          styles.banner,
          { backgroundColor: session.color },
        ]}
      >
        <Text style={styles.category}>
          {session.category}
        </Text>

        <Text style={styles.subject}>
          {session.subject}
        </Text>

        <Text style={styles.tutor}>
          Tutor: {session.tutor}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.heading}>
          About this session
        </Text>

        <Text style={styles.description}>
          {session.description}
        </Text>

        <Text style={styles.heading}>
          Session Information
        </Text>

        <InfoRow label="Day" value={session.day} styles={styles} />

        <InfoRow
          label="Time"
          value={`${session.start_time} - ${session.end_time}`}
          styles={styles}
        />

        <InfoRow
          label="Location"
          value={session.room}
          styles={styles}
        />

        <InfoRow
          label="Available seats"
          value={String(session.seats)}
          styles={styles}
        />

        <Pressable
          style={styles.bookButton}
          onPress={handleBooking}
        >
          <Text style={styles.bookButtonText}>
            Book This Session
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function InfoRow({
  label,
  value,
  styles,
}: {
  label: string;
  value: string;
  styles: SessionDetailsStyles;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    banner: {
      padding: 25,
      minHeight: 190,
      justifyContent: 'center',
    },
    // Session banners keep fixed dark ink because session.color is a
    // light pastel in both themes.
    category: {
      color: '#C83255',
      fontWeight: '700',
      marginBottom: 12,
    },
    subject: {
      fontSize: 25,
      fontWeight: '800',
      color: '#29232A',
    },
    tutor: {
      color: '#55464C',
      fontSize: 15,
      marginTop: 10,
    },
    content: {
      padding: 22,
    },
    heading: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      marginTop: 18,
      marginBottom: 12,
    },
    description: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 22,
    },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    infoLabel: {
      color: colors.textSecondary,
    },
    infoValue: {
      color: colors.text,
      fontWeight: '600',
    },
    bookButton: {
      backgroundColor: colors.primary,
      padding: 17,
      borderRadius: 13,
      alignItems: 'center',
      marginTop: 30,
    },
    bookButtonText: {
      color: colors.primaryText,
      fontWeight: '700',
      fontSize: 15,
    },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background,
      padding: 24,
    },
    statusText: {
      color: colors.textSecondary,
      marginTop: 12,
      textAlign: 'center',
    },
    errorTitle: {
      color: colors.danger,
      fontWeight: '700',
      fontSize: 18,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
    },
    backText: {
      color: colors.primary,
      marginTop: 15,
    },
  });
