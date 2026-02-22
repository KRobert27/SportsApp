import { useAuth } from '@/contexts/authContext';
import { useUpdateUserProfile, useUserProfile } from '@/query/users.query';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { TextInput, Button, useTheme, ActivityIndicator, Text } from 'react-native-paper';
import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import AvatarProfile from '@/components/AvatarProfile';
import Constants from 'expo-constants';
import { UserUpdateData } from '@/types/Users';
import { AxiosError } from 'axios';
import { Ionicons } from '@expo/vector-icons';

export default function EditProfileScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { data: userData, isLoading, isError } = useUserProfile(user?.username || '');

  const { mutate: updateUserProfile, isPending } = useUpdateUserProfile();

  const [errorsUpdate, setErrorsUpdate] = useState({
    fullname: '',
    country: '',
    city: '',
  });

  const PUBLIC_API_KEY = Constants.expoConfig?.extra?.API_URL;

  const [fullname, setFullname] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => {
    if (userData) {
      setFullname(userData.fullname || '');
      setCountry(userData.country || '');
      setCity(userData.city || '');
    }
  }, [userData]);

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (isError || !userData) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.onSurface }}>Failed to load profile</Text>
      </View>
    );
  }

  const handleSave = () => {
    if (!fullname || !country || !city) {
      setErrorsUpdate({
        fullname: fullname ? '' : 'Full name is required',
        country: country ? '' : 'Country is required',
        city: city ? '' : 'City is required',
      });
      return;
    }

    const updatedUserData: UserUpdateData = {
      fullname,
      country,
      city,
    };

    updateUserProfile(updatedUserData, {
      onSuccess: () => {
        router.back();
      },
      onError: (error) => {
        console.log('Error updating profile:', error);
        const err = error as AxiosError<{ message: string[] }>;
        const backendMessages = err.response?.data?.message;

        if (err.response?.status === 400) {
          const errorMsgs = {
            fullname: '',
            country: '',
            city: '',
          };

          if (Array.isArray(backendMessages)) {
            backendMessages.forEach((msg) => {
              const lowerMsg = msg.toLowerCase();
              if (lowerMsg.includes('fullname')) errorMsgs.fullname = msg;
              else if (lowerMsg.includes('country')) errorMsgs.country = msg;
              else if (lowerMsg.includes('city')) errorMsgs.city = msg;
            });
          }

          setErrorsUpdate(errorMsgs);
        } else {
          Alert.alert('Error', 'An unexpected error occurred. Please try again later.');
        }
      },
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.onSurface }]}>Edit Profile</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={styles.container} style={{ backgroundColor: colors.background }}>
        <View style={styles.avatarWrapper}>
          <AvatarProfile
            initialUri={
              userData.avatarFilename
                ? `http://${PUBLIC_API_KEY}:3000/uploads/${userData.avatarFilename}`
                : `http://${PUBLIC_API_KEY}:3000/uploads/avatar_placeholder.jpg`
            }
            onImageChange={(uri) => console.log('new image selected:', uri)}
          />
        </View>

        <TextInput
          label="Full Name"
          value={fullname}
          onChangeText={(text) => {
            setFullname(text);
            if (errorsUpdate.fullname) {
              setErrorsUpdate((prev) => ({ ...prev, fullname: '' }));
            }
          }}
          mode="outlined"
          style={styles.input}
          theme={{ roundness: 12 }}
          error={!!errorsUpdate.fullname}
        />
        {errorsUpdate.fullname && <Text style={styles.errorText}>{errorsUpdate.fullname}</Text>}
        <TextInput
          label="Country"
          value={country}
          onChangeText={(text) => {
            setCountry(text);
            if (errorsUpdate.country) {
              setErrorsUpdate((prev) => ({ ...prev, country: '' }));
            }
          }}
          mode="outlined"
          style={styles.input}
          theme={{ roundness: 12 }}
          error={!!errorsUpdate.country}
        />
        {errorsUpdate.country && <Text style={styles.errorText}>{errorsUpdate.country}</Text>}
        <TextInput
          label="City"
          value={city}
          onChangeText={(text) => {
            setCity(text);
            if (errorsUpdate.city) {
              setErrorsUpdate((prev) => ({ ...prev, city: '' }));
            }
          }}
          mode="outlined"
          style={styles.input}
          theme={{ roundness: 12 }}
          error={!!errorsUpdate.city}
        />
        {errorsUpdate.city && <Text style={styles.errorText}>{errorsUpdate.city}</Text>}
        <Button mode="contained" style={styles.button} onPress={handleSave} loading={isPending}>
          Save Changes
        </Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  avatarWrapper: {
    alignItems: 'center',
    marginBottom: 20,
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 10,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: -10,
    marginBottom: 8,
    textAlign: 'left',
    width: '100%',
    paddingLeft: 4,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 40,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
