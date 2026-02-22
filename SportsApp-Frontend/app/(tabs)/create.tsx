import { View, StyleSheet, Text, Pressable } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import { useState, useEffect } from 'react';
import { useTheme, TextInput, Button, Portal, Modal, IconButton, Card } from 'react-native-paper';
import { useAllSports, useSportVariants } from '@/query/sports.query';
import { Calendar } from 'react-native-calendars';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useRouter } from 'expo-router';
import { useLocation } from '@/contexts/locationContext';
import { DateTime } from 'luxon';
import { useCreateEvent } from '@/query/events.query';

export default function CreateEventScreen() {
  const { colors } = useTheme();
  const { data: sports } = useAllSports();

  const { mutate: createEventMutation, isPending } = useCreateEvent();

  const [selectedSport, setSelectedSport] = useState<number | null>(null);
  const [sportOpen, setSportOpen] = useState(false);
  const [sportItems, setSportItems] = useState<{ label: string; value: number }[]>([]);

  const [variantOpen, setVariantOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<number | null>(null);
  const [variantItems, setVariantItems] = useState<{ label: string; value: number }[]>([]);

  const { data: variants } = useSportVariants(selectedSport ?? 0);

  const [eventDate, setEventDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [startOpen, setStartOpen] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);

  const router = useRouter();

  const { location, clearLocation } = useLocation();

  const [errors, setErrors] = useState({
    sport: '',
    variant: '',
    date: '',
    startTime: '',
    endTime: '',
    location: '',
  });

  const [startOptions, setStartOptions] = useState(
    Array.from({ length: 13 }, (_, i) => {
      const hour = i + 8;
      return { label: `${hour}:00`, value: hour };
    }),
  );

  const [endOpen, setEndOpen] = useState(false);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [endOptions, setEndOptions] = useState(
    Array.from({ length: 14 }, (_, i) => {
      const hour = i + 9;
      return { label: `${hour}:00`, value: hour };
    }),
  );

  useEffect(() => {
    if (sports) {
      setSportItems(sports.map((s) => ({ label: s.name, value: s.id })));
    }
  }, [sports]);

  useEffect(() => {
    if (variants) {
      setVariantItems(variants.map((v) => ({ label: v.name, value: v.id })));
    }
  }, [variants]);

  const formatDateString = (date: Date | null) => {
    if (!date) return '';
    return date.toLocaleDateString();
  };

  const isoDateString = eventDate?.toISOString().split('T')[0] || '';

  const handleCreateEvent = () => {
    const errorMsgs: any = {};
    let valid = true;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const localNow = DateTime.local();
    localNow.set({ hour: 0, minute: 0, second: 0, millisecond: 0 });

    if (!selectedSport) {
      errorMsgs.sport = 'Sport is required.';
      valid = false;
    }
    if (!selectedVariant) {
      errorMsgs.variant = 'Variant is required.';
      valid = false;
    }
    if (!eventDate) {
      errorMsgs.date = 'Event date is required.';
      valid = false;
    } else if (eventDate < today) {
      errorMsgs.date = 'Event date cannot be in the past.';
      valid = false;
    }
    if (!startTime) {
      errorMsgs.startTime = 'Start time is required.';
      valid = false;
    }
    if (!endTime) {
      errorMsgs.endTime = 'End time is required.';
      valid = false;
    }
    if (!location) {
      errorMsgs.location = 'Location is required.';
      valid = false;
    }

    if (eventDate && startTime !== null) {
      const eventDateTime = DateTime.fromJSDate(eventDate);
      const eventStart = eventDateTime.set({ hour: startTime, minute: 0, second: 0, millisecond: 0 });
      const localNow = DateTime.local();

      if (eventStart < localNow) {
        errorMsgs.startTime = 'Start time cannot be in the past.';
        valid = false;
      }
    }
    if (startTime && endTime && startTime >= endTime) {
      errorMsgs.startTime = 'Start time must be before end time.';
      errorMsgs.endTime = 'End time must be after start time.';
      valid = false;
    }

    setErrors(errorMsgs);

    if (!valid) return;

    const eventDateTime = DateTime.fromJSDate(eventDate!);
    const startsAt = eventDateTime.set({ hour: startTime!, minute: 0 }).toISO();
    const endsAt = eventDateTime.set({ hour: endTime!, minute: 0 }).toISO();

    const eventDateISO = eventDateTime.toISODate() ?? '';

    const eventData = {
      sportVariantId: selectedVariant!,
      eventDate: eventDateISO,
      address: location?.address ?? '',
      locationLat: location?.latitude ?? 0,
      locationLng: location?.longitude ?? 0,
      startsAt: startsAt ?? '',
      endsAt: endsAt ?? '',
    };

    createEventMutation(eventData, {
      onSuccess: () => {
        setSelectedSport(null);
        setSelectedVariant(null);
        setEventDate(null);
        setStartTime(null);
        setEndTime(null);
        setErrors({
          sport: '',
          variant: '',
          date: '',
          startTime: '',
          endTime: '',
          location: '',
        });
        clearLocation();
        router.replace('/(tabs)/my-events');
      },
      onError: (error) => {
        let message: string | undefined;
        if (
          typeof error === 'object' &&
          error !== null &&
          'response' in error &&
          typeof (error as any).response === 'object'
        ) {
          console.error('Error creating event:', (error as any).response?.data);
          message = (error as any).response?.data?.message;
        } else {
          message = (error as any).message || 'Unknown error';
        }

        if (message === 'Event date cannot be in the past') {
          setErrors((prev) => ({ ...prev, date: message }));
        } else if (message === 'Start time cannot be in the past') {
          setErrors((prev) => ({ ...prev, startTime: message }));
        } else if (message === 'End time must be after start time') {
          setErrors((prev) => ({ ...prev, endTime: message }));
        } else {
          alert('Unexpected error while creating event.');
        }
      },
    });
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      enableOnAndroid={true}
      extraScrollHeight={100}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.onBackground }]}>Create your sport event</Text>

      <View style={{ zIndex: 1000 }}>
        <Text style={[styles.label, { color: colors.onBackground }]}>Select Sport:</Text>
        <DropDownPicker
          open={sportOpen}
          value={selectedSport}
          items={sportItems}
          setOpen={setSportOpen}
          setValue={setSelectedSport}
          setItems={setSportItems}
          placeholder="Choose sport"
          listMode="MODAL"
          style={[styles.dropdown, { backgroundColor: colors.surface, borderColor: colors.outline }]}
          textStyle={{ color: colors.onSurface }}
          dropDownContainerStyle={{ backgroundColor: colors.surface, borderColor: colors.outline }}
          zIndex={3000}
          zIndexInverse={1000}
          modalProps={{
            animationType: 'slide',
          }}
          modalContentContainerStyle={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
          }}
          CloseIconComponent={() => <IconButton icon="close" iconColor={colors.onSurface} size={24} />}
        />
        {errors.sport && <Text style={styles.errorText}>{errors.sport}</Text>}
      </View>

      <View style={{ zIndex: 999, marginTop: 24 }}>
        <Text style={[styles.label, { color: colors.onBackground }]}>Select Variant:</Text>
        <DropDownPicker
          open={variantOpen}
          value={selectedVariant}
          items={variantItems}
          setOpen={setVariantOpen}
          setValue={setSelectedVariant}
          setItems={setVariantItems}
          placeholder="Choose variant"
          listMode="MODAL"
          style={[
            styles.dropdown,
            { backgroundColor: colors.surface, borderColor: colors.outline },
            !selectedSport && { backgroundColor: colors.surfaceDisabled, opacity: 0.6 },
          ]}
          textStyle={{ color: colors.onSurface }}
          dropDownContainerStyle={{ backgroundColor: colors.surface, borderColor: colors.outline }}
          disabled={!selectedSport}
          zIndex={2500}
          zIndexInverse={1500}
          modalProps={{
            animationType: 'slide',
          }}
          modalContentContainerStyle={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
          }}
          CloseIconComponent={() => <IconButton icon="close" iconColor={colors.onSurface} size={24} />}
        />
        {errors.variant && <Text style={styles.errorText}>{errors.variant}</Text>}
      </View>

      <Pressable onPress={() => setShowDatePicker(true)} style={{ width: '100%', marginTop: 24 }}>
        <TextInput
          label="Date"
          value={formatDateString(eventDate)}
          mode="outlined"
          editable={false}
          style={styles.input}
          theme={{ roundness: 12 }}
          pointerEvents="none"
          right={<TextInput.Icon icon="calendar" onPress={() => setShowDatePicker(true)} />}
        />
      </Pressable>
      {errors.date && <Text style={styles.errorText}>{errors.date}</Text>}

      {showDatePicker && (
        <Portal>
          <Modal
            visible={showDatePicker}
            onDismiss={() => setShowDatePicker(false)}
            contentContainerStyle={[styles.modalContainer, { backgroundColor: colors.background }]}
          >
            <Calendar
              onDayPress={(day: { dateString: string | number | Date }) => {
                setEventDate(new Date(day.dateString));
                setShowDatePicker(false);
              }}
              markedDates={{
                [isoDateString]: {
                  selected: true,
                  selectedColor: colors.primary,
                  selectedTextColor: '#ffffff',
                },
              }}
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
              minDate={new Date().toISOString().split('T')[0]}
            />
            <Button onPress={() => setShowDatePicker(false)} style={{ marginTop: 12 }}>
              Close
            </Button>
          </Modal>
        </Portal>
      )}

      <View style={{ zIndex: 998, marginTop: 24 }}>
        <Text style={[styles.label, { color: colors.onBackground }]}>Start Time:</Text>
        <DropDownPicker
          open={startOpen}
          value={startTime}
          items={startOptions}
          setOpen={setStartOpen}
          setValue={setStartTime}
          setItems={setStartOptions}
          placeholder="Choose start hour"
          listMode="MODAL"
          style={[styles.dropdown, { backgroundColor: colors.surface, borderColor: colors.outline }]}
          textStyle={{ color: colors.onSurface }}
          dropDownContainerStyle={{ backgroundColor: colors.surface, borderColor: colors.outline }}
          zIndex={2000}
          zIndexInverse={2000}
          modalProps={{
            animationType: 'slide',
          }}
          modalContentContainerStyle={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
          }}
          CloseIconComponent={() => <IconButton icon="close" iconColor={colors.onSurface} size={24} />}
        />
        {errors.startTime && <Text style={styles.errorText}>{errors.startTime}</Text>}
      </View>

      <View style={{ zIndex: 997, marginTop: 24 }}>
        <Text style={[styles.label, { color: colors.onBackground }]}>End Time:</Text>
        <DropDownPicker
          open={endOpen}
          value={endTime}
          items={endOptions}
          setOpen={setEndOpen}
          setValue={setEndTime}
          setItems={setEndOptions}
          placeholder="Choose end hour"
          listMode="MODAL"
          style={[styles.dropdown, { backgroundColor: colors.surface, borderColor: colors.outline }]}
          textStyle={{ color: colors.onSurface }}
          dropDownContainerStyle={{ backgroundColor: colors.surface, borderColor: colors.outline }}
          zIndex={1500}
          zIndexInverse={2500}
          modalProps={{
            animationType: 'slide',
          }}
          modalContentContainerStyle={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
          }}
          CloseIconComponent={() => <IconButton icon="close" iconColor={colors.onSurface} size={24} />}
        />
        {errors.endTime && <Text style={styles.errorText}>{errors.endTime}</Text>}
      </View>

      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 32 }}>
        <Button
          onPress={() => router.push('/map-selector')}
          mode="contained"
          style={{ marginTop: 16, marginBottom: 16 }}
        >
          Select Location
        </Button>
        <Text style={{ color: colors.onBackground, fontSize: 18, marginBottom: 8 }}>Selected Location:</Text>

        {location ? (
          <Card style={{ backgroundColor: colors.surface, padding: 12, borderRadius: 12, marginBottom: 16 }}>
            <Card.Content>
              <Text style={{ color: colors.onSurface, fontSize: 14, marginBottom: 4 }}>
                <Text style={{ fontWeight: 'bold' }}>Address: </Text>
                {location.address}
              </Text>
              <Text style={{ color: colors.onSurface, fontSize: 14 }}>
                <Text style={{ fontWeight: 'bold' }}>Coordinates: </Text>
                {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
              </Text>
            </Card.Content>
          </Card>
        ) : (
          <Text style={{ marginVertical: 8, color: colors.outline }}>No location selected</Text>
        )}
      </View>
      {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
      <Button
        mode="contained"
        onPress={handleCreateEvent}
        style={{ marginBottom: 40, marginTop: 8 }}
        loading={isPending}
      >
        Create Event
      </Button>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 80,
    paddingBottom: 60,
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    alignSelf: 'center',
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    marginBottom: 6,
  },
  dropdown: {
    borderColor: '#ccc',
  },
  input: {
    width: '100%',
    marginBottom: 6,
  },
  modalContainer: {
    padding: 20,
    margin: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: 14,
    marginTop: 4,
  },
});
