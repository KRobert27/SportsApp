import { useTheme, IconButton } from 'react-native-paper';
import { View, StyleSheet, Platform, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { useActionSheet } from '@expo/react-native-action-sheet';
import * as FileSystem from 'expo-file-system';
import { useUploadAvatar } from '@/query/users.query';
import { useAuth } from '@/contexts/authContext';
import { Image } from 'expo-image';

type Props = {
  initialUri: string;
  size?: number;
  onImageChange?: (uri: string) => void;
};

export default function AvatarProfile({ initialUri, size = 100, onImageChange }: Props) {
  const { colors } = useTheme();
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const { showActionSheetWithOptions } = useActionSheet();

  const { user } = useAuth();

  const { mutate: uploadAvatar } = useUploadAvatar();

  useEffect(() => {
    setAvatarUri(initialUri ?? null);
  }, [initialUri]);

  const handleAvatarChange = () => {
    const options = Platform.OS === 'android' ? ['Camera', 'Gallery', 'Cancel', ' '] : ['Camera', 'Gallery', 'Cancel'];
    const cancelButtonIndex = 2;

    showActionSheetWithOptions(
      {
        options,
        cancelButtonIndex,
        title: 'Select an image',
        message: 'Choose an image from your camera or library',
        tintColor: colors.primary,
      },
      async (selectedIndex) => {
        if (selectedIndex === 0) {
          await pickImage('camera');
        } else if (selectedIndex === 1) {
          await pickImage('library');
        }
      },
    );
  };

  const pickImage = async (source: 'camera' | 'library') => {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      alert(source === 'camera' ? 'Need permission to access the camera!' : 'Need permission to access the library!');
      return;
    }

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
          });

    if (!result.canceled) {
      const selectedUri = result.assets[0].uri;

      const folderUri = FileSystem.documentDirectory + 'profileimages/';
      await FileSystem.makeDirectoryAsync(folderUri, { intermediates: true });

      const ext = selectedUri.split('.').pop()?.split('?')[0] || 'jpg';

      if (ext !== 'jpg' && ext !== 'jpeg' && ext !== 'png') {
        Alert.alert('Invalid file type', 'Please select a JPG or PNG image.');
        return;
      }

      const filename = `avatar_${user?.id}_${Date.now()}.jpg`;
      const destinationUri = folderUri + filename;

      console.log('Destination URI:', destinationUri);

      await FileSystem.copyAsync({
        from: selectedUri,
        to: destinationUri,
      });

      setAvatarUri(destinationUri);
      onImageChange?.(destinationUri);

      uploadAvatar(destinationUri, {
        onSuccess: (data) => {
          console.log('Avatar from backend url:', data.avatarFilename);
        },
        onError: (err) => {
          console.error('Avatar failed to upload:', err);
        },
      });
    }
  };

  return (
    <View style={styles.avatarContainer}>
      <Image
        source={avatarUri ?? initialUri}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: '#ccc',
        }}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
      />

      <IconButton
        icon="pencil"
        size={16}
        iconColor={colors.background}
        style={[styles.editButton, { backgroundColor: colors.primary }]}
        onPress={handleAvatarChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  avatarContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  editButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderRadius: 16,
    padding: 0,
    margin: 0,
  },
});
