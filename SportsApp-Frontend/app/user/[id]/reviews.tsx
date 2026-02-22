import { useLocalSearchParams, router } from 'expo-router';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { useTheme } from 'react-native-paper';
import { useUserReviews } from '@/query/reviews.query';
import { ActivityIndicator } from 'react-native';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

export default function UserReviewsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = Number(id);
  const { colors } = useTheme();
  const { data: reviews, isLoading, isError, isFetching, refetch } = useUserReviews(userId);
  const PUBLIC_API_KEY = Constants.expoConfig?.extra?.API_URL;

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (isError || !reviews) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.error }}>Failed to load reviews.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.onSurface }]}>Reviews</Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={reviews}
        keyExtractor={(item) => item.id.toString()}
        style={{ paddingHorizontal: 16 }}
        contentContainerStyle={{ paddingBottom: 16 }}
        maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={{ color: colors.onSurface }}>No reviews yet.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
            <View style={styles.userInfo}>
              <View style={styles.leftUser}>
                <Image
                  source={
                    item.reviewer.avatarFilename
                      ? `http://${PUBLIC_API_KEY}:3000/uploads/${item.reviewer.avatarFilename}`
                      : `http://${PUBLIC_API_KEY}:3000/uploads/avatar_placeholder.jpg`
                  }
                  style={styles.avatar}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                  transition={0}
                  priority="high"
                />

                <View>
                  <Text style={[styles.username, { color: colors.onSurface }]}>{item.reviewer.fullname}</Text>
                  <Text style={[styles.date, { color: colors.onSurface }]}>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>
              <Text style={[styles.rating, { color: colors.onSurface }]}>⭐ {item.rating}/5</Text>
            </View>

            <Text style={{ color: colors.onSurface }}>{item.comment}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  card: {
    borderRadius: 12,
    padding: 24,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    borderWidth: 1,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  leftUser: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  username: {
    fontSize: 18,
    fontWeight: '600',
  },
  rating: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  date: {
    marginTop: 4,
    fontSize: 12,
    opacity: 0.7,
  },
});
