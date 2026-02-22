import { View, Text, FlatList, StyleSheet, Pressable, RefreshControl, TouchableOpacity } from 'react-native';
import { usePastEvents } from '@/query/events.query';
import { useTheme } from 'react-native-paper';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function PastEventsScreen() {
  const { colors } = useTheme();
  const { data: events, isLoading, isError, refetch, isFetching } = usePastEvents();

  if (isLoading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.centerText, { color: colors.onSurface }]}>Loading past events...</Text>
      </View>
    );
  }

  if (isError || !events) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.centerText, { color: colors.error }]}>Failed to load past events.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.onSurface }]}>Past Events </Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={events}
        contentContainerStyle={{ paddingBottom: 50 }}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}
        ListEmptyComponent={
          <Text style={[styles.centerText, { color: colors.onSurface }]}>
            You haven't participated in any past events.
          </Text>
        }
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          return (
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
                <Text
                  style={{ color: item.isOwner ? colors.primary : colors.onSurface, fontWeight: 'bold', fontSize: 12 }}
                >
                  {item.isOwner ? 'CREATOR' : 'JOINED'}
                </Text>
              </View>
              <Text style={[styles.label, { color: colors.onSurface }]}>📍 {item.address}</Text>
              <Text style={[styles.label, { color: colors.onSurface }]}>
                📅 {new Date(item.eventDate).toLocaleDateString()}
              </Text>
              <Text style={[styles.label, { color: colors.onSurface }]}>
                ⏰ {new Date(item.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –{' '}
                {new Date(item.endsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
              <Text style={[styles.label, { color: colors.onSurface }]}>
                👥 Participants: {item.currentParticipants} / {item.currentParticipants + item.availableSlots}
              </Text>
            </Pressable>
          );
        }}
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
  label: {
    fontSize: 14,
    marginVertical: 2,
  },
  centerText: {
    textAlign: 'center',
    marginTop: 100,
    fontSize: 16,
  },
  centerContainer: {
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
});
