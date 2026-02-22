import { View, Text, FlatList, StyleSheet, Pressable, RefreshControl, Platform } from 'react-native';
import { useNearbyEvents } from '@/query/events.query';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Button, Modal, Portal, useTheme } from 'react-native-paper';
import { router } from 'expo-router';
import DropDownPicker from 'react-native-dropdown-picker';
import { Calendar } from 'react-native-calendars';
import { useAllSports } from '@/query/sports.query';
import { useActionSheet } from '@expo/react-native-action-sheet';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import RadiusSlider from '@/components/Slider';

export default function HomeScreen() {
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const { colors } = useTheme();

  const [selectedSport, setSelectedSport] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const { data: sports } = useAllSports();

  const [sportOpen, setSportOpen] = useState(false);
  const [sportItems, setSportItems] = useState<{ label: string; value: number }[]>([]);

  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const { showActionSheetWithOptions } = useActionSheet();

  const [selectedRadius, setSelectedRadius] = useState<number>(15);

  const openSortSheet = () => {
    const options =
      Platform.OS === 'android'
        ? ['Sort by date ↑', 'Sort by date ↓', 'Cancel', '']
        : ['Sort by date ↑', 'Sort by date ↓', 'Cancel'];

    const cancelButtonIndex = 2;

    showActionSheetWithOptions(
      {
        options,
        cancelButtonIndex,
      },
      (selectedIndex) => {
        if (selectedIndex === 0) {
          setSortOrder('asc');
        } else if (selectedIndex === 1) {
          setSortOrder('desc');
        }
      },
    );
  };

  useEffect(() => {
    if (sports) {
      setSportItems(sports.map((s) => ({ label: s.name, value: s.id })));
    }
  }, [sports]);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Permission to access location was denied');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setCoords({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
    })();
  }, []);

  const {
    data: events,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useNearbyEvents(
    coords?.latitude ?? 0,
    coords?.longitude ?? 0,
    selectedSport ?? undefined,
    selectedDate ?? undefined,
    selectedRadius,
  );

  if (!coords || isLoading || isError) {
    let message = 'Fetching location...';
    if (coords && isLoading) message = 'Loading events...';
    if (isError) message = 'Error fetching events.';

    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.centerText, { color: colors.onSurface }]}>{message}</Text>
      </View>
    );
  }

  const sortedEvents = [...(events ?? [])].sort((a, b) => {
    const dateA = new Date(a.startsAt).getTime();
    const dateB = new Date(b.startsAt).getTime();
    return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.filterBox,
          {
            backgroundColor: colors.background,
            borderColor: colors.primary,
            width: '90%',
            alignContent: 'center',
            alignSelf: 'center',
            zIndex: 5000,
          },
        ]}
      >
        <Text style={[styles.filterTitle, { color: colors.onSurface }]}>Filter Events</Text>
        <Text style={[styles.inputLabel, { color: colors.onSurface }]}>Sport</Text>
        <DropDownPicker
          open={sportOpen}
          value={selectedSport}
          items={sportItems}
          setOpen={(open) => {
            setSportOpen(open);
          }}
          setValue={setSelectedSport}
          setItems={setSportItems}
          placeholder="Filter by sport"
          style={{ backgroundColor: colors.surface, marginBottom: 8, borderRadius: 16 }}
          textStyle={{ color: colors.onSurface }}
          dropDownContainerStyle={{ backgroundColor: colors.surface }}
          zIndex={3000}
          zIndexInverse={1000}
        />

        <Text style={[styles.inputLabel, { color: colors.onSurface }]}>Date</Text>
        <Button
          icon="calendar"
          mode="outlined"
          onPress={() => setShowDatePicker(true)}
          style={{ marginBottom: 12 }}
          labelStyle={{ color: colors.onSurface }}
          buttonColor={colors.surface}
        >
          {selectedDate ? `Date: ${selectedDate}` : 'Filter by date'}
        </Button>
        <RadiusSlider value={selectedRadius} onChange={(val) => setSelectedRadius(val)} />

        <Button
          mode="outlined"
          style={{
            borderRadius: 20,
            alignSelf: 'center',
            paddingHorizontal: 12,
            marginTop: 4,
          }}
          icon="close"
          onPress={() => {
            setSelectedSport(null);
            setSelectedDate(null);
            setSportOpen(false);
            setSelectedRadius(15);
            setShowDatePicker(false);
          }}
          labelStyle={{ color: 'red' }}
        >
          Clear Filters
        </Button>
      </View>

      <Portal>
        <Modal
          visible={showDatePicker}
          onDismiss={() => setShowDatePicker(false)}
          contentContainerStyle={[styles.modalContainer, { backgroundColor: colors.background }]}
        >
          <Calendar
            minDate={new Date().toISOString().split('T')[0]}
            onDayPress={(day) => {
              setSelectedDate(day.dateString);
              setShowDatePicker(false);
            }}
            markedDates={
              selectedDate
                ? {
                    [selectedDate]: {
                      selected: true,
                      selectedColor: colors.primary,
                      selectedTextColor: '#fff',
                    },
                  }
                : undefined
            }
            theme={{
              backgroundColor: colors.background,
              calendarBackground: colors.background,
              textSectionTitleColor: colors.onBackground,
              dayTextColor: colors.onBackground,
              monthTextColor: colors.onBackground,
              selectedDayBackgroundColor: colors.primary,
              selectedDayTextColor: '#fff',
              todayTextColor: colors.primary,
              arrowColor: colors.primary,
              textDisabledColor: colors.outline,
            }}
          />
          <Button onPress={() => setShowDatePicker(false)} style={{ marginTop: 12 }}>
            Close
          </Button>
        </Modal>
      </Portal>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <Text style={[styles.title, { color: colors.onSurface }]}>Nearby Events</Text>
        <Button
          mode="outlined"
          onPress={openSortSheet}
          icon={() => (
            <MaterialCommunityIcons
              name={sortOrder === 'asc' ? 'sort-calendar-descending' : 'sort-calendar-ascending'}
              size={20}
              color={colors.onSurface}
              style={{ marginRight: 4, marginTop: 2 }}
            />
          )}
          contentStyle={{ flexDirection: 'row-reverse' }}
          labelStyle={{ fontSize: 14, color: colors.onSurface }}
          style={{
            borderRadius: 20,
            borderColor: colors.outline,
            height: 40,
          }}
        >
          Sort by:
        </Button>
      </View>

      <FlatList
        data={sortedEvents}
        contentContainerStyle={{
          paddingBottom: 50,
        }}
        scrollIndicatorInsets={{
          right: 0,
        }}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}
        ListEmptyComponent={
          <Text style={[styles.centerText, { color: colors.onSurface }]}>No nearby events found.</Text>
        }
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const isFull = item.isFull;

          return (
            <Pressable
              onPress={() => {
                if (!isFull) router.push(`/event/${item.id}`);
              }}
              disabled={isFull}
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.primary,
                  opacity: isFull ? 0.5 : pressed ? 0.9 : 1,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.name, { color: colors.onSurface }]}>
                  {item.sport} – {item.variant}
                </Text>
                {isFull ? (
                  <Text style={{ color: 'red', fontWeight: 'bold', fontSize: 12 }}>FULL</Text>
                ) : (
                  <Text style={[styles.moreDetails, { color: colors.primary }]}>More details</Text>
                )}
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
    marginBottom: 8,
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    paddingHorizontal: 12,
    zIndex: 1000,
  },
  modalContainer: {
    padding: 20,
    margin: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  filterBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    backgroundColor: 'transparent',
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
    marginTop: 4,
  },
});
