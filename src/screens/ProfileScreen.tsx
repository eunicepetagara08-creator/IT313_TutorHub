
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { useAuth } from '@/context/AuthContext';
import { useProfileStore } from '@/store/profileStore';
import {
  useAppTheme,
  ThemeColors,
} from '@/context/ThemeContext';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  const photoUri = useProfileStore((state) => state.photoUri);
  const setPhotoUri = useProfileStore((state) => state.setPhotoUri);

  const { colors, isDark, toggleTheme } = useAppTheme();

  const [loading, setLoading] = useState(false);

  const fullName =
    user?.user_metadata?.full_name || 'Student Account';

  const email = user?.email || 'No email available';

  const styles = createStyles(colors);

  const handlePermissionDenied = (message: string) => {
    Alert.alert('Permission Required', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Open Settings',
        onPress: () => Linking.openSettings(),
      },
    ]);
  };

  const choosePhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        if (permission.canAskAgain) {
          Alert.alert(
            'Gallery Permission',
            'TutorHub needs permission to access your photos.',
          );
        } else {
          handlePermissionDenied(
            'Gallery permission is blocked. Please enable it in your phone settings.',
          );
        }
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Error', 'Unable to open your photo gallery.');
    }
  };

  const takePhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        if (permission.canAskAgain) {
          Alert.alert(
            'Camera Permission',
            'TutorHub needs permission to use your camera.',
          );
        } else {
          handlePermissionDenied(
            'Camera permission is blocked. Please enable it in your phone settings.',
          );
        }
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Error', 'Unable to open your camera.');
    }
  };

  const removePhoto = () => {
    Alert.alert(
      'Remove Profile Photo',
      'Are you sure you want to remove your profile photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => setPhotoUri(null),
        },
      ],
    );
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            setLoading(true);
            await signOut();
          } catch {
            Alert.alert(
              'Error',
              'Unable to log out. Please try again.',
            );
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Profile Header */}
      <View style={styles.headerRow}>
        <Text style={styles.title}>My Profile</Text>

        <TouchableOpacity
          style={styles.themeToggle}
          onPress={toggleTheme}
          activeOpacity={0.8}
          accessibilityRole="switch"
          accessibilityLabel="Toggle dark mode"
          accessibilityState={{ checked: isDark }}
        >
          <Ionicons
            name={isDark ? 'sunny' : 'moon'}
            size={23}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {fullName.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.email}>{email}</Text>

        <TouchableOpacity
          style={styles.photoButton}
          onPress={choosePhoto}
          activeOpacity={0.8}
        >
          <Text style={styles.photoButtonText}>Choose Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cameraButton}
          onPress={takePhoto}
          activeOpacity={0.8}
        >
          <Text style={styles.cameraButtonText}>Take Photo</Text>
        </TouchableOpacity>

        {photoUri && (
          <TouchableOpacity onPress={removePhoto}>
            <Text style={styles.removeText}>Remove Photo</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Student Information */}
      <View style={styles.infoCard}>
        <Text style={styles.label}>Student Information</Text>

        <Text style={styles.info}>
          Campus: USTP Villanueva
        </Text>

        <Text style={styles.info}>
          Account: Registered Student
        </Text>

        <Text style={styles.info}>
          Email: {email}
        </Text>
      </View>

      {/* Logout */}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.logoutText}>Logout</Text>
        )}
      </TouchableOpacity>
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
      padding: 24,
      paddingBottom: 40,
    },

    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 20,
      marginBottom: 25,
    },

    title: {
      fontSize: 27,
      fontWeight: '800',
      color: colors.text,
    },

    themeToggle: {
      width: 46,
      height: 46,
      borderRadius: 23,
      backgroundColor: colors.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      elevation: 3,
    },

    profileCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 25,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },

    avatarContainer: {
      width: 110,
      height: 110,
      marginBottom: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },

    avatar: {
      width: 110,
      height: 110,
      borderRadius: 55,
    },

    avatarPlaceholder: {
      width: 110,
      height: 110,
      borderRadius: 55,
      backgroundColor: colors.accent,
      justifyContent: 'center',
      alignItems: 'center',
    },

    avatarText: {
      fontSize: 40,
      fontWeight: '800',
      color: colors.primary,
    },

    name: {
      fontSize: 19,
      fontWeight: '700',
      color: colors.text,
    },

    email: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 5,
      textAlign: 'center',
    },

    photoButton: {
      backgroundColor: colors.primary,
      padding: 13,
      borderRadius: 10,
      width: '100%',
      alignItems: 'center',
      marginTop: 20,
    },

    photoButtonText: {
      color: '#FFFFFF',
      fontWeight: '700',
    },

    cameraButton: {
      backgroundColor: colors.accent,
      padding: 13,
      borderRadius: 10,
      width: '100%',
      alignItems: 'center',
      marginTop: 10,
    },

    cameraButtonText: {
      color: colors.primary,
      fontWeight: '700',
    },

    removeText: {
      color: colors.danger,
      fontWeight: '600',
      marginTop: 15,
    },

    infoCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 20,
      marginTop: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },

    label: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 15,
    },

    info: {
      color: colors.textSecondary,
      fontSize: 14,
      marginBottom: 12,
    },

    logoutButton: {
      backgroundColor: '#DC2626',
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginTop: 25,
    },

    logoutText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700',
    },
  });
