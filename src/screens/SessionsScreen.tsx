
import React, { useMemo } from 'react';

import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import SessionCard from '@/components/SessionCard';

import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

import { useFilterStore } from '@/store/filterStore';
import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';

import {
  useAppTheme,
  ThemeColors,
} from '@/context/ThemeContext';

import type { Category } from '@/types/tutoring';
import type { RootStackParamList } from '@/navigation/types';

type NavigationProp =
  NativeStackNavigationProp<RootStackParamList>;

const categories: Array<Category | 'All'> = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

export default function SessionsScreen() {
  const navigation = useNavigation<NavigationProp>();

  // Get current theme.
  const { colors, isDark } = useAppTheme();

  // Create styles using current theme colors.
  const styles = createStyles(colors);

  // Search and category filters.
  const searchText = useFilterStore(
    (state) => state.searchText
  );

  const selectedCategory = useFilterStore(
    (state) => state.selectedCategory
  );

  const setSearchText = useFilterStore(
    (state) => state.setSearchText
  );

  const setSelectedCategory = useFilterStore(
    (state) => state.setSelectedCategory
  );

  const resetFilters = useFilterStore(
    (state) => state.resetFilters
  );

  // Load tutoring sessions.
  const {
    data: sessions = [],
    isLoading,
    isError,
    refetch,
  } = useSessions();

  // Load the signed-in student's bookings.
  const {
    data: bookings = [],
    isLoading: bookingsLoading,
  } = useBookings();

  // Get sessions already booked by this student.
  const bookedSessions = useMemo(() => {
    return sessions.filter((session) =>
      bookings.some(
        (booking) => booking.session_id === session.id
      )
    );
  }, [sessions, bookings]);

  // Apply search and category filters.
  const filteredSessions = useMemo(
    () =>
      filterSessions(
        sessions,
        searchText,
        selectedCategory
      ),
    [sessions, searchText, selectedCategory]
  );

  // Loading screen.
  if (isLoading) {
    return (
      <View style={styles.center}>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
        />

        <ActivityIndicator
          size="large"
          color={colors.primary}
        />

        <Text style={styles.statusText}>
          Loading sessions...
        </Text>
      </View>
    );
  }

  // Error screen.
  if (isError) {
    return (
      <View style={styles.center}>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
        />

        <Text style={styles.errorTitle}>
          Unable to load sessions
        </Text>

        <Text style={styles.statusText}>
          Please check your connection and try again.
        </Text>

        <Pressable
          style={styles.clearButton}
          onPress={() => refetch()}
        >
          <Text style={styles.clearButtonText}>
            Retry
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />

      <FlatList
        data={filteredSessions}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshing={false}
        onRefresh={() => refetch()}

        // Screen header.
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.greeting}>
                Hello, Student! 👋
              </Text>

              <Text style={styles.title}>
                Find Your Tutor
              </Text>

              <Text style={styles.subtitle}>
                Discover tutoring sessions around your campus.
              </Text>
            </View>

            {/* Search input */}
            <TextInput
              style={styles.searchInput}
              placeholder="Search subject or tutor..."
              placeholderTextColor={colors.muted}
              value={searchText}
              onChangeText={setSearchText}
            />

            {/* Category filters */}
            <Text style={styles.sectionTitle}>
              Categories
            </Text>

            <FlatList
              horizontal
              data={categories}
              keyExtractor={(item) => item}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
              renderItem={({ item }) => {
                const isSelected =
                  selectedCategory === item;

                return (
                  <Pressable
                    onPress={() =>
                      setSelectedCategory(item)
                    }
                    style={[
                      styles.categoryButton,
                      isSelected &&
                        styles.categoryButtonActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        isSelected &&
                          styles.categoryTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              }}
            />

            {/* Available sessions heading */}
            <View style={styles.resultsHeader}>
              <Text style={styles.sectionTitle}>
                Available Sessions
              </Text>

              <Text style={styles.resultCount}>
                {filteredSessions.length} found
              </Text>
            </View>

            {!bookingsLoading &&
              bookedSessions.length > 0 && (
                <Text style={styles.conflictExplanation}>
                  Sessions marked Conflict overlap with one of your bookings.
                </Text>
              )}
          </View>
        }

        // Individual session cards.
        renderItem={({ item }) => {
          const otherBookedSessions =
            bookedSessions.filter(
              (booked) => booked.id !== item.id
            );

          const conflictingSession = bookingsLoading
            ? false
            : hasConflict(item, otherBookedSessions);

          return (
            <View style={styles.sessionItem}>
              {conflictingSession && (
                <View style={styles.conflictLabel}>
                  <Text style={styles.conflictLabelText}>
                    ⚠ Conflict
                  </Text>
                </View>
              )}

              <SessionCard
                session={item}
                onPress={() =>
                  navigation.navigate('SessionDetails', {
                    sessionId: item.id,
                  })
                }
              />
            </View>
          );
        }}

        // Empty search results.
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>
              🔍
            </Text>

            <Text style={styles.emptyTitle}>
              No sessions found
            </Text>

            <Text style={styles.emptyText}>
              Try another search or category.
            </Text>

            <Pressable
              style={styles.clearButton}
              onPress={resetFilters}
            >
              <Text style={styles.clearButtonText}>
                Clear Filters
              </Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

// Theme-aware styles.
const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    listContent: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 30,
    },

    header: {
      marginBottom: 22,
    },

    greeting: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 8,
    },

    title: {
      fontSize: 28,
      fontWeight: '800',
      color: colors.text,
    },

    subtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 6,
      lineHeight: 21,
    },

    searchInput: {
      backgroundColor: colors.input,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 14,
      marginBottom: 24,
      color: colors.text,
    },

    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },

    categoryList: {
      paddingVertical: 14,
      gap: 9,
    },

    categoryButton: {
      paddingHorizontal: 16,
      paddingVertical: 9,
      borderRadius: 25,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },

    categoryButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    categoryText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: '600',
    },

    categoryTextActive: {
      color: colors.primaryText,
    },

    resultsHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 12,
      marginBottom: 16,
    },

    resultCount: {
      color: colors.textSecondary,
      fontSize: 12,
    },

    sessionItem: {
      marginBottom: 14,
    },

    conflictExplanation: {
      color: colors.textSecondary,
      fontSize: 12,
      marginBottom: 14,
      lineHeight: 18,
    },

    conflictLabel: {
      alignSelf: 'flex-start',
      backgroundColor: colors.accent,
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 20,
      marginBottom: 7,
    },

    conflictLabelText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '800',
    },

    emptyContainer: {
      alignItems: 'center',
      paddingVertical: 50,
      paddingHorizontal: 20,
    },

    emptyEmoji: {
      fontSize: 42,
      marginBottom: 12,
    },

    emptyTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },

    emptyText: {
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: 8,
      lineHeight: 20,
    },

    clearButton: {
      marginTop: 18,
      backgroundColor: colors.primary,
      paddingHorizontal: 20,
      paddingVertical: 11,
      borderRadius: 10,
    },

    clearButtonText: {
      color: colors.primaryText,
      fontWeight: '700',
      fontSize: 13,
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
  });