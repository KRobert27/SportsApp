import { useAuth } from '@/contexts/authContext';
import { RefreshControl, ScrollView, StyleSheet, View, Animated, Dimensions, Pressable } from 'react-native';
import { Text, Button, Card, Divider, useTheme, IconButton } from 'react-native-paper';
import { StarRatingDisplay } from 'react-native-star-rating-widget';
import { useUserProfile } from '@/query/users.query';
import { ActivityIndicator } from 'react-native';
import AvatarProfile from '@/components/AvatarProfile';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

export default function ProfileScreen() {
  const { colors } = useTheme();
  const { user, logout } = useAuth();
  const { data: userData, isLoading, isError, isFetching, refetch } = useUserProfile(user?.username || '');
  const PUBLIC_API_KEY = Constants.expoConfig?.extra?.API_URL;
  const { bottom } = useSafeAreaInsets();

  const [showSettings, setShowSettings] = useState(false);
  const drawerAnim = useState(new Animated.Value(Dimensions.get('window').width))[0];

  const openDrawer = () => {
    setShowSettings(true);
    Animated.timing(drawerAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const closeDrawer = () => {
    Animated.timing(drawerAnim, {
      toValue: Dimensions.get('window').width,
      duration: 300,
      useNativeDriver: false,
    }).start(() => setShowSettings(false));
  };

  if (isError) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.onSurface }}>Error loading profile</Text>
      </View>
    );
  }

  if (isLoading || !userData) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: bottom + 80 }]}
        style={{ backgroundColor: colors.background }}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}
      >
        <IconButton icon="cog" size={26} onPress={openDrawer} style={styles.settingsIcon} iconColor={colors.primary} />

        <AvatarProfile
          initialUri={
            userData.avatarFilename
              ? `http://${PUBLIC_API_KEY}:3000/uploads/${userData.avatarFilename}`
              : `http://${PUBLIC_API_KEY}:3000/uploads/avatar_placeholder.jpg`
          }
          onImageChange={(uri) => console.log('new image selected:', uri)}
        />
        <Text style={styles.name}>{userData.fullname}</Text>

        <View style={styles.reviewsContainer}>
          <Text
            style={[styles.reviewsText, { color: colors.primary }]}
            onPress={() => router.push(`/user/${userData.id}/reviews`)}
          >
            Reviews ({userData.reviewCount})
          </Text>
          <View style={styles.ratingGroup}>
            <Text style={styles.ratingText}>Rating:</Text>
            <StarRatingDisplay rating={userData.averageRating} starSize={22} starStyle={{ marginHorizontal: 1 }} />
            <Text style={styles.ratingText}>{userData.averageRating.toFixed(1)}</Text>
          </View>
        </View>

        <Card style={[styles.card, { backgroundColor: colors.surface }]}>
          <Card.Title title="Personal Information" />
          <Card.Content>
            <Text style={styles.txt}>Email: {userData.email}</Text>
            <Text style={styles.txt}>Country: {userData.country}</Text>
            <Text style={styles.txt}>City: {userData.city}</Text>
            <Text style={styles.txt}>Birth Date: {new Date(userData.birthDate).toLocaleDateString('en-CA')}</Text>
          </Card.Content>
        </Card>

        <Divider style={styles.divider} />
        <Button mode="outlined" style={styles.button} onPress={() => router.push('../user/past-events')}>
          Past Events
        </Button>
        <Divider style={styles.divider} />
        <Button mode="contained" style={styles.button} onPress={() => router.push('/(edit)/edit-profile')}>
          Edit Profile
        </Button>
      </ScrollView>

      {showSettings && (
        <View style={StyleSheet.absoluteFill}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeDrawer} />

          <Animated.View
            style={[
              styles.drawer,
              {
                backgroundColor: colors.surface,
                paddingTop: bottom + 20,
                transform: [{ translateX: drawerAnim }],
              },
            ]}
          >
            <Text style={[styles.drawerTitle, { color: colors.onSurface }]}>Settings</Text>
            <Button
              mode="outlined"
              style={[styles.drawerButton, { borderColor: 'red', marginTop: 20 }]}
              onPress={logout}
              labelStyle={{ color: 'red' }}
            >
              Logout
            </Button>
            <Button onPress={closeDrawer} style={{ marginTop: 12 }}>
              Close
            </Button>
          </Animated.View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
  },
  settingsIcon: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
  },
  name: {
    marginTop: 40,
    fontSize: 22,
    marginBottom: 15,
  },
  card: {
    width: '100%',
    marginVertical: 20,
  },
  divider: {
    width: '100%',
    marginVertical: 10,
  },
  button: {
    marginVertical: 5,
    width: '100%',
  },
  txt: {
    paddingBottom: 5,
  },
  reviewsContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  reviewsText: {
    fontSize: 16,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  ratingGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  ratingText: {
    fontSize: 16,
    marginRight: 4,
    fontWeight: 'bold',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawer: {
    position: 'absolute',
    right: 0,
    width: '70%',
    height: '100%',
    padding: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  drawerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  drawerButton: {
    width: '100%',
  },
});
