import { View, StyleSheet, ScrollView, Pressable, Alert, Platform, useColorScheme } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme, Text, Button, Card, Divider } from 'react-native-paper';
import { useMemo, useState } from 'react';
import { useEventById, useJoinedEvents, useJoinEvent, useLeaveEvent } from '@/query/events.query';
import { useAuth } from '@/contexts/authContext';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Callout } from 'react-native-maps';
import { Image } from 'expo-image';
import Constants from 'expo-constants';
import { useDeleteEvent } from '@/query/events.query';
import mapDarkStyle from '@/assets/mapDarkStyle.json';
import { Linking } from 'react-native';

export default function EventDetailsScreen() {
  const { colors } = useTheme();

  const scheme = useColorScheme();

  const darkmode = scheme === 'dark';

  const router = useRouter();

  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const { user } = useAuth();
  const id = Number(eventId);

  const PUBLIC_API_KEY = Constants.expoConfig?.extra?.API_URL;

  const { data: event, isLoading, isError, refetch } = useEventById(id);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: _, refetch: refetch2 } = useJoinedEvents();

  const { mutate: join, isPending: isJoining } = useJoinEvent(id, {
    onError: (error: any) => {
      if (error?.response?.data.statusCode === 404) {
        setErrorMessage('Something went wrong, try again later.');
      } else if (error?.response?.data.statusCode === 403) {
        setErrorMessage('You are already a participant of this event.');
      } else if (error?.response?.data.statusCode === 400) {
        setErrorMessage(error?.response?.data.message || 'Bad request, please try again.');
      } else if (error?.response?.data.message) {
        setErrorMessage(error?.response?.data.message);
      } else if (error?.response?.data.statusCode === 500) {
        setErrorMessage('Server error, please try again later.');
      } else {
        setErrorMessage('Failed to join event');
      }
    },
    onSuccess: () => {
      setErrorMessage(null);
      refetch();
      refetch2();
    },
  });

  const { mutate: leave, isPending: isLeaving } = useLeaveEvent(id, {
    onError: (error: any) => {
      if (error?.response?.data.statusCode === 404) {
        setErrorMessage('Not found, please try again later.');
      } else if (error?.response?.data.statusCode === 403) {
        setErrorMessage(error?.response?.data.message || 'Bad request, please try again.');
      } else if (error?.response?.data.statusCode === 400) {
        setErrorMessage(error?.response?.data.message || 'Bad request, please try again.');
      } else if (error?.response?.data.message) {
        setErrorMessage(error?.response?.data.message);
      } else if (error?.response?.data.statusCode === 500) {
        setErrorMessage('Server error, please try again later.');
      } else {
        setErrorMessage('Failed to leave event');
      }
    },
    onSuccess: () => {
      setErrorMessage(null);
      refetch();
      refetch2();
    },
  });

  const isOwner = useMemo(() => event && user && event.ownerId === user.id, [event, user]);

  const isParticipant = useMemo(() => {
    return event?.participants.some((p) => p.id === user?.id);
  }, [event, user]);

  const [showCallout, setShowCallout] = useState(true);

  const { mutate: removeEvent, isPending: isDeleting } = useDeleteEvent(id, {
    onSuccess: () => {
      setErrorMessage(null);
      refetch();
      refetch2();
      router.replace('/(tabs)/my-events');
    },
    onError: (error: any) => {
      setErrorMessage(error?.response?.data?.message || 'Failed to delete event');
    },
  });

  if (isLoading) {
    return <Text style={styles.loading}>Loading...</Text>;
  }

  if (isError || !event) {
    return <Text style={styles.error}>Failed to load event details.</Text>;
  }

  const getSportIconName = (sport: string) => {
    switch (sport.toLowerCase()) {
      case 'basketball':
        return 'basketball';
      case 'football':
      case 'futsal':
        return 'soccer';
      case 'tennis':
        return 'tennis';
      case 'table tennis':
        return 'table-tennis';
      case 'volleybll':
        return 'volleyball';
      case 'handball':
        return 'handball';
      default:
        return 'run-fast';
    }
  };
  const isPastEvent = new Date(event.startsAt) < new Date();

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}>
      <Pressable onPress={() => router.back()} style={styles.backIcon}>
        <Ionicons name="arrow-back" size={28} color={colors.primary} />
      </Pressable>

      <Text style={styles.eventTitle}>
        {event.sport} – {event.variant}
      </Text>
      <Card style={[styles.card, { backgroundColor: colors.background }]}>
        <Card.Title title="Details:" titleStyle={styles.title} />
        <Card.Content>
          <View style={styles.row}>
            <Ionicons name="location-sharp" size={20} color={colors.primary} />
            <Text style={styles.label}>Address:</Text>
            <Text style={styles.value}>{event.address}</Text>
          </View>

          <View style={styles.row}>
            <Ionicons name="calendar" size={20} color={colors.primary} />
            <Text style={styles.label}>Date:</Text>
            <Text style={styles.value}>
              {new Date(event.eventDate).toLocaleDateString(undefined, {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>

          <View style={styles.row}>
            <Ionicons name="time" size={20} color={colors.primary} />
            <Text style={styles.label}>Time:</Text>
            <Text style={styles.value}>
              {new Date(event.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –{' '}
              {new Date(event.endsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>

          <View style={styles.row}>
            <MaterialCommunityIcons name={getSportIconName(event.sport)} size={20} color={colors.primary} />

            <Text style={styles.label}>Sport:</Text>
            <Text style={styles.value}>
              {event.sport} – {event.variant}
            </Text>
          </View>

          <View style={styles.row}>
            <Ionicons name="people" size={20} color={colors.primary} />
            <Text style={styles.label}>Participants:</Text>
            <Text style={styles.value}>
              {event.currentParticipants} / {event.currentParticipants + event.availableSlots}
            </Text>
          </View>
        </Card.Content>

        <Divider style={{ marginVertical: 12 }} />

        <Card.Actions style={styles.actions}>
          {isPastEvent ? (
            <View
              style={{
                padding: 12,
                borderRadius: 8,
                backgroundColor: colors.surface,
                borderColor: colors.outline,
                borderWidth: 1,
                flex: 1,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: colors.onSurface, fontStyle: 'italic' }}>
                🕒 This event is in the past. You can no longer join, leave, or delete it.
              </Text>
            </View>
          ) : isOwner ? (
            <Button
              mode="contained"
              buttonColor="red"
              textColor="white"
              disabled={isDeleting}
              style={{ flex: 1 }}
              onPress={() => {
                Alert.alert('Confirm Delete', 'Are you sure you want to delete this event?', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: () => removeEvent() },
                ]);
              }}
            >
              Delete Event
            </Button>
          ) : isParticipant ? (
            <Button mode="outlined" onPress={() => leave()} disabled={isLeaving} style={{ flex: 1 }}>
              Leave
            </Button>
          ) : (
            <Button mode="contained" onPress={() => join()} disabled={isJoining} style={{ flex: 1 }}>
              Join
            </Button>
          )}
        </Card.Actions>

        {errorMessage && (
          <View
            style={{
              marginBottom: 10,
              padding: 10,
              backgroundColor: colors.background,
              borderRadius: 12,
              margin: 10,
              borderColor: '#d32f2f',
              borderWidth: 1,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#d32f2f' }}>{errorMessage}</Text>
          </View>
        )}
      </Card>
      {(isParticipant || isOwner) && (
        <Button icon="chat" mode="outlined" onPress={() => router.push(`/(chat)/${id}`)} style={{ marginTop: 16 }}>
          Open Event Chat
        </Button>
      )}

      <View style={{ marginTop: 24 }}>
        <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 8, color: colors.onSurface }}>Participants</Text>
        <View
          style={{
            borderWidth: 1,
            borderColor: colors.outline,
            borderRadius: 12,
            padding: 12,
            backgroundColor: colors.surface,
          }}
        >
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {event.participants.map((participant) => (
              <Pressable
                key={participant.id}
                style={{ alignItems: 'center', marginRight: 16 }}
                onPress={() => {
                  if (participant.id === user?.id) {
                    router.push('/(tabs)/profile');
                  } else {
                    router.push(`/user/${participant.id}`);
                  }
                }}
              >
                <View
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    overflow: 'hidden',
                    backgroundColor: '#ccc',
                  }}
                >
                  <Image
                    source={
                      participant.avatarUrl
                        ? `http://${PUBLIC_API_KEY}:3000/uploads/${participant.avatarUrl}`
                        : `http://${PUBLIC_API_KEY}:3000/uploads/avatar_placeholder.jpg`
                    }
                    style={{ width: '100%', height: '100%' }}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    transition={0}
                    priority="high"
                  />
                </View>
                <Text
                  style={{
                    marginTop: 6,
                    fontSize: 12,
                    color: colors.onSurface,
                    maxWidth: 72,
                    textAlign: 'center',
                  }}
                >
                  {participant.fullname}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>

      <View style={styles.mapContainer}>
        <Text style={styles.mapTitle}>Location:</Text>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: event.locationLat,
            longitude: event.locationLng,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          }}
          customMapStyle={Platform.OS === 'android' && darkmode ? mapDarkStyle : []}
        >
          <Marker
            coordinate={{ latitude: event.locationLat, longitude: event.locationLng }}
            onPress={() => setShowCallout(true)}
          >
            {showCallout && (
              <Callout onPress={() => setShowCallout(false)}>
                <View style={{ width: 200 }}>
                  <Text style={{ fontWeight: 'bold' }}>{event.sport}</Text>
                  <Text>{event.address}</Text>
                </View>
              </Callout>
            )}
          </Marker>
        </MapView>
        <Button
          icon="navigation"
          mode="contained"
          style={{ marginTop: 12 }}
          onPress={() => {
            const lat = event.locationLat;
            const lng = event.locationLng;
            const label = encodeURIComponent(event.address);
            const url =
              Platform.OS === 'ios'
                ? `http://maps.apple.com/?ll=${lat},${lng}&q=${label}`
                : `geo:${lat},${lng}?q=${lat},${lng}(${label})`;

            Linking.canOpenURL(url)
              .then((supported) => {
                if (supported) {
                  return Linking.openURL(url);
                } else {
                  console.log('Unable to open map URL:', url);
                }
              })
              .catch((err) => {
                console.log('Unexpected error opening map:', err);
              });
          }}
        >
          Navigate to Address
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    flexGrow: 1,
  },
  backIcon: {
    marginBottom: 12,
  },
  loading: {
    marginTop: 50,
    textAlign: 'center',
    fontSize: 18,
  },
  error: {
    marginTop: 50,
    textAlign: 'center',
    fontSize: 18,
    color: 'red',
  },
  card: {
    elevation: 4,
    borderRadius: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  row: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
  value: {
    fontSize: 16,
    marginLeft: 4,
    flexShrink: 1,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  map: {
    marginTop: 20,
    height: 250,
    borderRadius: 12,
    overflow: 'hidden',
  },
  mapContainer: {
    marginTop: 24,
    overflow: 'hidden',
  },
  mapTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  eventTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
});
