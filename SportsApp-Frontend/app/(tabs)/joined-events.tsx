import { View, Text, FlatList, StyleSheet, Pressable, RefreshControl } from 'react-native';
import { useJoinedEvents } from '@/query/events.query';
import { useTheme } from 'react-native-paper';
import { router } from 'expo-router';

export default function JoinedEventsScreen() {
  const { colors } = useTheme();
  const { data: events, isLoading, isError, isFetching, refetch } = useJoinedEvents();

  if (isLoading || isError) {
    const message = isLoading ? 'Loading your events...' : 'Error loading your events.';

    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.centerText, { color: colors.onSurface }]}>{message}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.onSurface }]}>Joined Events</Text>
      <FlatList
        data={events}
        contentContainerStyle={{ paddingBottom: 50 }}
        scrollIndicatorInsets={{
          right: 0,
        }}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}
        ListEmptyComponent={
          <Text style={[styles.centerText, { color: colors.onSurface }]}>You haven't joined any events yet.</Text>
        }
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/event/${item.id}`)}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.primary,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <View style={styles.cardHeader}>
              <Text style={[styles.name, { color: colors.onSurface }]}>
                {item.sport} – {item.variant}
              </Text>
              <Text style={[styles.moreDetails, { color: colors.primary }]}>More details</Text>
            </View>
            <Text style={[styles.label, { color: colors.onSurface }]}>
              📅 Date:{' '}
              {new Date(item.eventDate).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
            <Text style={[styles.label, { color: colors.onSurface }]}>
              ⏰ Time:{' '}
              {new Date(item.startsAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}{' '}
              –{' '}
              {new Date(item.endsAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
            <Text style={[styles.label, { color: colors.onSurface }]}>
              👥 Participants: {item.currentParticipants} / {item.currentParticipants + item.availableSlots}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 24,
    flex: 1,
    paddingHorizontal: 12,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  card: {
    padding: 16,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    marginHorizontal: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
  },
  moreDetails: {
    fontSize: 13,
    fontWeight: '500',
  },
  label: {
    fontSize: 14,
    marginVertical: 2,
  },
  centerText: {
    textAlign: 'center',
    marginTop: 100,
    fontSize: 16,
  },
});
