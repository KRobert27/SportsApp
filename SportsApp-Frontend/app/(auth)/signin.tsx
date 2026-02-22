import { useState } from 'react';
import { View, StyleSheet, Alert, Text } from 'react-native';
import { Button, Divider, TextInput, useTheme } from 'react-native-paper';
import { Link, router } from 'expo-router';
import { Image } from 'expo-image';
import { useUserLogin } from '@/query/users.query';
import { AxiosError } from 'axios';

export default function SignIn() {
  const { colors } = useTheme();
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState({
    usernameORemail: '',
    password: '',
  });

  const { mutate: loginUser, isPending } = useUserLogin();

  const handleSignIn = () => {
    const errorMsgs: any = {};

    let validLogin = true;

    if (!usernameOrEmail) {
      errorMsgs.usernameORemail = 'Username or email is required.';
      validLogin = false;
    }
    if (!password) {
      errorMsgs.password = 'Password is required.';
      validLogin = false;
    }

    setErrors(errorMsgs);

    if (!validLogin) {
      return;
    }

    loginUser(
      { usernameOrEmail, password },
      {
        onSuccess: () => {
          router.replace('/(tabs)/home');
        },
        onError: (error) => {
          const err = error as AxiosError<{ message: string }>;
          const errorMessage = err.response?.data?.message || 'Something went wrong';
          Alert.alert('Login Failed', errorMessage);
        },
      },
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Image
        source={require('../../assets/images/logo.png')}
        style={{ width: '50%', height: 250, marginBottom: 40, marginTop: 10 }}
        contentFit="contain"
      />
      <TextInput
        label="Username or Email"
        value={usernameOrEmail}
        onChangeText={(text) => {
          setUsernameOrEmail(text);
          if (errors.usernameORemail) {
            setErrors((prev) => ({ ...prev, usernameORemail: '' }));
          }
        }}
        style={[styles.input, { backgroundColor: colors.surface, color: colors.onSurface }]}
        keyboardType="email-address"
        autoCapitalize="none"
        underlineColor="transparent"
        mode="outlined"
        theme={{ roundness: 16 }}
        left={<TextInput.Icon icon="email" color={colors.primary} />}
        error={!!errors.usernameORemail}
      />
      {errors.usernameORemail && <Text style={styles.errorText}>{errors.usernameORemail}</Text>}
      <TextInput
        label="Password"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          if (errors.password) {
            setErrors((prev) => ({ ...prev, password: '' }));
          }
        }}
        secureTextEntry={!showPassword}
        underlineColor="transparent"
        mode="outlined"
        style={[styles.input, { backgroundColor: colors.surface, color: colors.onSurface }]}
        theme={{ roundness: 16 }}
        left={<TextInput.Icon icon="lock" color={colors.primary} />}
        right={
          <TextInput.Icon icon={showPassword ? 'eye' : 'eye-off'} onPress={() => setShowPassword(!showPassword)} />
        }
        error={!!errors.password}
      />
      {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

      <Button
        mode="contained"
        style={styles.button}
        onPress={handleSignIn}
        labelStyle={{ fontSize: 18, fontWeight: 'bold' }}
        loading={isPending}
      >
        Log In
      </Button>

      <Divider style={[styles.separator, { backgroundColor: colors.outline }]} />

      <View style={styles.row}>
        <Text style={[styles.text, { color: colors.onBackground }]}>Don't have an account?</Text>
        <Link href="/(auth)/signup" style={[styles.link, { color: colors.primary }]}>
          Sign Up
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  input: {
    width: '100%',
    marginBottom: 16,
    paddingHorizontal: 12,
  },
  button: {
    width: '100%',
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 18,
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
