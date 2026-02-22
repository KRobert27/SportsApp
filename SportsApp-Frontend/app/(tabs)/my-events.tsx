import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl } from 'react-native';
import { useMyEvents } from '@/query/events.query';
import { useTheme } from 'react-native-paper';
import { router } from 'expo-router';

export default function MyEventsScreen() {
  const { colors } = useTheme();
  const { data: events, isLoading, isError, isFetching, refetch } = useMyEvents();

  if (isLoading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.onSurface }}>Loading events...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.onSurface }}>Error loading your events.</Text>
      </View>
    );
  }
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.onSurface }]}>My Events</Text>
      <FlatList
        data={events}
        ListEmptyComponent={
          <Text style={[styles.centerText, { color: colors.onSurface }]}>You haven't created any events yet.</Text>
        }
        scrollIndicatorInsets={{
          right: 0,
        }}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}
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
  container: { paddingHorizontal: 16, paddingTop: 24, flex: 1 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 16 },
  card: {
    padding: 16,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  name: { fontSize: 18, fontWeight: '600' },
  label: { fontSize: 14, marginVertical: 2 },
  centerText: { textAlign: 'center', marginTop: 100, fontSize: 16 },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  moreDetails: {
    fontSize: 13,
    fontWeight: '500',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
