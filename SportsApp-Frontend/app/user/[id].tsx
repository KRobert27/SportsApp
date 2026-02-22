import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text, Button, Card, Divider, useTheme } from 'react-native-paper';
import { StarRatingDisplay } from 'react-native-star-rating-widget';
import { useUserById } from '@/query/users.query';
import { ActivityIndicator } from 'react-native';
import AvatarProfile from '@/components/AvatarProfile';
import Constants from 'expo-constants';

export default function UserProfileScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = Number(id);

  const { data: userData, isLoading, isError } = useUserById(userId);
  const PUBLIC_API_KEY = Constants.expoConfig?.extra?.API_URL;

  if (isError) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.onSurface }}> Error loading user profile</Text>
      </View>
    );
  }

  if (isLoading || !userData) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container} style={{ backgroundColor: colors.background }}>
      <AvatarProfile
        initialUri={
          userData.avatarFilename
            ? `http://${PUBLIC_API_KEY}:3000/uploads/${userData.avatarFilename}`
            : `http://${PUBLIC_API_KEY}:3000/uploads/avatar_placeholder.jpg`
        }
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

      <Button mode="contained" style={styles.button} onPress={() => router.push(`/user/${id}/write-review`)}>
        Write Review
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
  },
  name: {
    marginTop: 10,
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
});
