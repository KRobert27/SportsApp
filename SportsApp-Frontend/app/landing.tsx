import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Button, Divider, useTheme } from 'react-native-paper';
import { Image } from 'expo-image';
import { useAuth } from '@/contexts/authContext';
import { useEffect } from 'react';

export default function LandingScreen() {
  const { colors } = useTheme();
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      router.replace('./(tabs)/home');
    }
  }, [user]);

  return (
    <View style={{ ...styles.container, backgroundColor: colors.background }}>
      <Text style={{ ...styles.title, color: colors.onBackground }}>Welcome to SportsApp</Text>
      <Image source={require('../assets/sports.png')} style={styles.image} contentFit="contain" transition={500} />
      <Text style={{ ...styles.subtitle, color: colors.onBackground }}>
        Join or create activities, connect with friends, and stay active together.
      </Text>

      <View style={styles.buttonContainer}>
        <Button
          mode="contained"
          style={styles.button}
          labelStyle={{ fontSize: 18, fontWeight: 'bold' }}
          onPress={() => router.replace('/(auth)/signin')}
        >
          Sign In
        </Button>

        <Divider style={[styles.separator, { backgroundColor: colors.outline }]} />

        <Button
          mode="contained"
          style={styles.button}
          labelStyle={{ fontSize: 18, fontWeight: 'bold' }}
          onPress={() => router.replace('/(auth)/signup')}
        >
          Create Account
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: 250,
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#555',
    marginBottom: 32,
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
  },
  button: {
    paddingVertical: 10,
    borderRadius: 16,
    marginBottom: 10,
    marginTop: 10,
    width: '100%',
    alignItems: 'center',
  },
  separator: {
    height: 1,
    width: '100%',
    marginVertical: 12,
  },
});
