
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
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

import {
  uploadProfileAvatar,
  removeProfileAvatar,
} from '@/services/profileApi';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  const photoUri = useProfileStore((state) => state.photoUri);
  const setPhotoUri = useProfileStore((state) => state.setPhotoUri);

  const { colors, isDark, toggleTheme } = useAppTheme();

  const [loading, setLoading] = useState(false);
  const [removing, setRemoving] = useState(false);

  const fullName =
    user?.user_metadata?.full_name || 'Student Account';

  const email = user?.email || 'No email available';

  const avatarUrl =
    typeof user?.user_metadata?.avatar_url === 'string'
      ? user.user_metadata.avatar_url
      : null;

  const styles = createStyles(colors);

  // Synchronize the saved avatar with the profile store.
  useEffect(() => {
    setPhotoUri(avatarUrl);
  }, [user?.id, avatarUrl, setPhotoUri]);

  // Prefer the current account's saved URL.
  const displayedPhoto = photoUri || avatarUrl;

  const handlePermissionDenied = (message: string) => {
    Alert.alert('Permission Required', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Open Settings',
        onPress: () => Linking.openSettings(),
      },
    ]);
  };

  // Upload the selected image to Supabase Storage.
  const uploadSelectedPhoto = async (
    asset: ImagePicker.ImagePickerAsset,
  ) => {
    if (!user?.id) {
      Alert.alert('Login Required', 'Please log in again.');
      return;
    }

    if (!asset.base64) {
      Alert.alert(
        'Photo Error',
        'Unable to read the selected photo. Please select another image.',
      );
      return;
    }

    try {
      setLoading(true);

      const uploadedUrl = await uploadProfileAvatar(
        user.id,
        asset.base64,
        asset.mimeType,
      );

      // Update the displayed profile picture.
      setPhotoUri(uploadedUrl);

      Alert.alert(
        'Success',
        'Your profile picture has been uploaded successfully.',
      );
    } catch (error) {
      console.error('Avatar upload error:', error);

      Alert.alert(
        'Upload Failed',
        'Unable to upload your profile picture. Please check your internet connection and try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  // Choose an image from the phone gallery.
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
        base64: true,
      });

      if (!result.canceled && result.assets?.[0]) {
        await uploadSelectedPhoto(result.assets[0]);
      }
    } catch (error) {
      console.error('Gallery error:', error);

      Alert.alert(
        'Error',
        'Unable to open your photo gallery.',
      );
    }
  };

  // Take a new profile picture using the camera.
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
        base64: true,
      });

      if (!result.canceled && result.assets?.[0]) {
        await uploadSelectedPhoto(result.assets[0]);
      }
    } catch (error) {
      console.error('Camera error:', error);

      Alert.alert(
        'Error',
        'Unable to open your camera.',
      );
    }
  };

  // Remove the saved profile picture.
  const removePhoto = () => {
    if (!user?.id) {
      Alert.alert('Error', 'Please log in again.');
      return;
    }

    Alert.alert(
      'Remove Profile Photo',
      'Are you sure you want to remove your profile photo?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              setRemoving(true);

              await removeProfileAvatar(user.id);

              setPhotoUri(null);

              Alert.alert(
                'Success',
                'Your profile picture has been removed.',
              );
            } catch (error) {
              console.error('Avatar removal error:', error);

              Alert.alert(
                'Error',
                'Unable to remove your profile picture. Please try again.',
              );
            } finally {
              setRemoving(false);
            }
          },
        },
      ],
    );
  };

  // Log out of the current account.
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);

              await signOut();

              setPhotoUri(null);
            } catch (error) {
              console.error('Logout error:', error);

              Alert.alert(
                'Error',
                'Unable to log out. Please try again.',
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Profile Header */}
      <View style={styles.headerRow}>
        <Text style={styles.title}>My Profile</Text>

        <Pressable
          style={({ pressed }) => [
            styles.themeToggle,
            pressed && styles.themeTogglePressed,
          ]}
          onPress={toggleTheme}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={
            isDark
              ? 'Switch to light mode'
              : 'Switch to dark mode'
          }
          accessibilityHint="Changes the app theme right away"
        >
          <Ionicons
            name={isDark ? 'sunny' : 'moon'}
            size={23}
            color={colors.primary}
          />
        </Pressable>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          {displayedPhoto ? (
            <Image
              source={{ uri: displayedPhoto }}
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

        {/* Choose Photo */}
        <TouchableOpacity
          style={styles.photoButton}
          onPress={choosePhoto}
          disabled={loading || removing}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={colors.primaryText} />
          ) : (
            <Text style={styles.photoButtonText}>
              Choose Photo
            </Text>
          )}
        </TouchableOpacity>

        {/* Take Photo */}
        <TouchableOpacity
          style={styles.cameraButton}
          onPress={takePhoto}
          disabled={loading || removing}
          activeOpacity={0.8}
        >
          <Text style={styles.cameraButtonText}>
            Take Photo
          </Text>
        </TouchableOpacity>

        {/* Remove Photo */}
        {displayedPhoto && (
          <TouchableOpacity
            onPress={removePhoto}
            disabled={loading || removing}
          >
            {removing ? (
              <ActivityIndicator
                color={colors.danger}
                style={{ marginTop: 15 }}
              />
            ) : (
              <Text style={styles.removeText}>
                Remove Photo
              </Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Student Information */}
      <View style={styles.infoCard}>
        <Text style={styles.label}>
          Student Information
        </Text>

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
        disabled={loading || removing}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator color={colors.primaryText} />
        ) : (
          <Text style={styles.logoutText}>
            Logout
          </Text>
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

    themeTogglePressed: {
      opacity: 0.75,
      transform: [{ scale: 0.94 }],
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
      color: colors.primaryText,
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
      backgroundColor: colors.dangerButton,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginTop: 25,
    },

    logoutText: {
      color: colors.onDanger,
      fontSize: 16,
      fontWeight: '700',
    },
  });
