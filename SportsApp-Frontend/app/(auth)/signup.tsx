import { useState } from 'react';
import { StyleSheet, Platform, Pressable, View } from 'react-native';
import { TextInput, Button, useTheme, Modal, Portal, Text, Divider } from 'react-native-paper';
import { Image } from 'expo-image';
import DateTimePicker from '@react-native-community/datetimepicker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useUserSignup } from '../..//query/users.query';
import { UserInDTO } from '../../types/Users';
import { Link, router } from 'expo-router';
import dayjs from 'dayjs';

export default function Signup() {
  const { colors } = useTheme();

  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [birthDate, setBirthDate] = useState<Date | null>(null);

  const [showPicker, setShowPicker] = useState(false);

  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');

  const [errors, setErrors] = useState({
    username: '',
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    birthDate: '',
    country: '',
    city: '',
  });

  const { mutate: signupUser, isPending } = useUserSignup();

  const handleSignup = () => {
    let validSignUp = true;

    const errorMsgs: any = {};

    if (!username) {
      errorMsgs.username = 'Username is required.';
      validSignUp = false;
    }

    if (!fullName) {
      errorMsgs.fullName = 'Full Name is required.';
      validSignUp = false;
    }

    if (!email) {
      errorMsgs.email = 'Email is required.';
      validSignUp = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errorMsgs.email = 'Email is invalid.';
      validSignUp = false;
    }

    if (!password) {
      errorMsgs.password = 'Password is required.';
      validSignUp = false;
    } else if (password.length < 6) {
      errorMsgs.password = 'Password must be at least 6 characters long.';
      validSignUp = false;
    }

    if (!confirmPassword) {
      errorMsgs.confirmPassword = 'Confirm Password is required.';
      validSignUp = false;
    } else if (password !== confirmPassword) {
      errorMsgs.confirmPassword = 'Passwords do not match.';
      validSignUp = false;
    }

    if (!birthDate) {
      errorMsgs.birthDate = 'Birth Date is required.';
      validSignUp = false;
    }

    if (!country) {
      errorMsgs.country = 'Country is required.';
      validSignUp = false;
    }

    if (!city) {
      errorMsgs.city = 'City is required.';
      validSignUp = false;
    }

    setErrors(errorMsgs);

    if (!validSignUp) {
      return;
    }

    const birthDateFormatted = dayjs(birthDate).format('YYYY-MM-DD');

    const userData: UserInDTO = {
      username,
      fullname: fullName,
      email,
      password,
      birthDate: birthDateFormatted,
      country,
      city,
    };

    signupUser(userData, {
      onSuccess: () => {
        setUsername('');
        setFullName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setBirthDate(null);
        setCountry('');
        setCity('');
        setErrors({
          username: '',
          fullName: '',
          email: '',
          password: '',
          confirmPassword: '',
          birthDate: '',
          country: '',
          city: '',
        });
        router.replace('/(auth)/signin');
      },
      onError: (error: any) => {
        if (error.response?.data?.message === 'Username already exists') {
          errorMsgs.username = 'Username already exists.';
        }
        if (error.response?.data?.message === 'Email already exists') {
          errorMsgs.email = 'Email already exists.';
        }
      },
    });
  };

  const handleDateChange = (type: any, selectedDate?: Date) => {
    if (type.type === 'dismissed' && Platform.OS === 'android') {
      setShowPicker(false);
      return;
    }

    if (selectedDate) {
      setBirthDate(selectedDate);
      if (Platform.OS === 'android' && type.type === 'set') {
        setShowPicker(false);
        console.log('showPicker:', showPicker);
      }
    }
  };

  const showDate = () => {
    if (Platform.OS === 'ios') {
      return (
        <Portal>
          <Modal
            visible={showPicker}
            onDismiss={() => setShowPicker(false)}
            contentContainerStyle={[styles.modalContainer, { backgroundColor: colors.background }]}
          >
            <DateTimePicker
              value={birthDate || new Date()}
              mode="date"
              display="spinner"
              onChange={handleDateChange}
              maximumDate={new Date()}
            />
            <Button onPress={() => setShowPicker(false)} style={{ marginTop: 12 }}>
              Done
            </Button>
          </Modal>
        </Portal>
      );
    } else {
      return (
        <DateTimePicker
          value={birthDate || new Date()}
          mode="date"
          display="spinner"
          onChange={handleDateChange}
          maximumDate={new Date()}
          minimumDate={new Date(1900, 0, 1)}
        />
      );
    }
  };

  return (
    <>
      <KeyboardAwareScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid={true}
        extraScrollHeight={Platform.OS === 'android' ? 175 : 10}
        enableAutomaticScroll={true}
        showsVerticalScrollIndicator={false}
      >
        <Image
          source={require('../../assets/images/logo.png')}
          style={{ width: '50%', height: 200, marginBottom: 5, marginTop: 0 }}
          contentFit="contain"
        />
        <TextInput
          label="Username"
          value={username}
          onChangeText={setUsername}
          style={styles.input}
          mode="outlined"
          theme={{ roundness: 12 }}
          error={!!errors.username}
          editable={!isPending}
        />
        {errors.username && <Text style={styles.errorText}>{errors.username}</Text>}
        <TextInput
          label="Full Name"
          value={fullName}
          onChangeText={setFullName}
          style={styles.input}
          mode="outlined"
          theme={{ roundness: 12 }}
          error={!!errors.fullName}
          editable={!isPending}
        />
        {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
        <TextInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          mode="outlined"
          theme={{ roundness: 12 }}
          error={!!errors.email}
          editable={!isPending}
        />
        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
        <TextInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          style={styles.input}
          secureTextEntry
          mode="outlined"
          theme={{ roundness: 12 }}
          error={!!errors.password}
          editable={!isPending}
        />
        {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
        <TextInput
          label="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          style={styles.input}
          secureTextEntry
          mode="outlined"
          theme={{ roundness: 12 }}
          error={!!errors.confirmPassword}
          editable={!isPending}
        />
        {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
        <Pressable onPress={() => setShowPicker(true)} style={{ width: '100%' }}>
          <TextInput
            label="Date of Birth"
            value={birthDate ? birthDate.toLocaleDateString() : ''}
            mode="outlined"
            editable={false}
            style={styles.input}
            theme={{ roundness: 12 }}
            pointerEvents="none"
            right={<TextInput.Icon icon="calendar" onPress={() => setShowPicker(true)} />}
            error={!!errors.birthDate}
          />
          {errors.birthDate && <Text style={styles.errorText}>{errors.birthDate}</Text>}
        </Pressable>
        <TextInput
          label="Country"
          value={country}
          onChangeText={setCountry}
          style={styles.input}
          mode="outlined"
          theme={{ roundness: 12 }}
          error={!!errors.country}
          editable={!isPending}
        />
        {errors.country && <Text style={styles.errorText}>{errors.country}</Text>}
        <TextInput
          label="City"
          value={city}
          onChangeText={setCity}
          style={styles.input}
          mode="outlined"
          theme={{ roundness: 12 }}
          error={!!errors.city}
          editable={!isPending}
        />
        {errors.city && <Text style={styles.errorText}>{errors.city}</Text>}
        <Button
          mode="contained"
          style={styles.button}
          onPress={handleSignup}
          labelStyle={{ fontSize: 16, fontWeight: 'bold' }}
          loading={isPending}
        >
          Sign Up
        </Button>
        {showPicker && showDate()}

        <Divider style={[styles.separator, { backgroundColor: colors.outline }]} />

        <View style={styles.row}>
          <Text style={[styles.text, { color: colors.onBackground }]}>Already have an account?</Text>
          <Link href="/(auth)/signin" style={[styles.link, { color: colors.primary }]}>
            Log In
          </Link>
        </View>
      </KeyboardAwareScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  separator: {
    height: 1,
    width: '100%',
    marginVertical: 16,
    marginTop: 24,
    marginBottom: 24,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 16,
    textAlign: 'center',
  },
  link: {
    marginLeft: 4,
    marginRight: 4,
    fontWeight: 'bold',
    fontSize: 18,
  },
  input: {
    width: '100%',
    marginBottom: 16,
  },
  scrollContainer: {
    padding: 24,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  button: {
    marginTop: 24,
    width: '100%',
    borderRadius: 16,
    paddingVertical: 8,
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 16,
    alignItems: 'center',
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
});
