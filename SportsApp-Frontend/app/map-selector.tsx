import { useEffect, useState } from 'react';
import { View, StyleSheet, Platform, Text } from 'react-native';
import MapView, { Marker, MapPressEvent } from 'react-native-maps';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { Button, IconButton, TextInput, useTheme } from 'react-native-paper';
import { useLocation } from '@/contexts/locationContext';
import mapDarkStyle from '@/assets/mapDarkStyle.json';

export default function MapSelectorScreen() {
  const fallbackRegion = {
    latitude: 47.4979,
    longitude: 19.0402,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  const colors = useTheme();
  const router = useRouter();
  const { setLocation } = useLocation();

  const [region, setRegion] = useState(fallbackRegion);
  const [selectedLocation, setSelectedLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(true);
  const [manualMode, setManualMode] = useState(false);

  const [manualAddress, setManualAddress] = useState('');
  const [manualCity, setManualCity] = useState('');
  const [errors, setErrors] = useState({ address: '', city: '' });

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermissionGranted(false);
        setManualMode(true);
        return;
      }

      setPermissionGranted(true);
      const loc = await Location.getCurrentPositionAsync({});
      setRegion({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    })();
  }, []);

  const handlePress = (e: MapPressEvent) => {
    setSelectedLocation(e.nativeEvent.coordinate);
  };

  const handleConfirm = async () => {
    if (manualMode) {
      const errorMsgs: any = {};
      let validAddress = true;
      if (!manualAddress) {
        errorMsgs.address = 'Address is required.';
        validAddress = false;
      }
      if (!manualCity) {
        errorMsgs.city = 'City is required.';
        validAddress = false;
      }
      setErrors(errorMsgs);
      if (!validAddress) return;

      try {
        const geo = await Location.geocodeAsync(`${manualAddress}, ${manualCity}`);
        const coords = geo[0];
        setLocation({
          latitude: coords?.latitude ?? 0,
          longitude: coords?.longitude ?? 0,
          address: `${manualAddress}, ${manualCity}`,
        });
      } catch {
        setLocation({
          latitude: 0,
          longitude: 0,
          address: `${manualAddress}, ${manualCity}`,
        });
      }

      router.back();
      return;
    }

    if (!selectedLocation) return;

    try {
      const result = await Location.reverseGeocodeAsync(selectedLocation);
      const { street, name, city, region, postalCode, country } = result[0] || {};
      const addressStr = `${name ?? ''} ${street ?? ''}, ${postalCode ?? ''} ${city ?? ''}, ${region ?? ''}, ${country ?? ''}`;

      setLocation({
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        address: addressStr || 'Unknown',
      });
    } catch {
      setLocation({
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        address: 'Unknown',
      });
    }

    router.back();
  };

  return (
    <View style={[{ flex: 1 }, { backgroundColor: colors.colors.background }]}>
      <View style={styles.backButtonContainer}>
        <IconButton
          icon="arrow-left"
          mode="contained"
          size={32}
          containerColor={colors.colors.surface}
          iconColor={colors.colors.primary}
          onPress={() => router.back()}
        />
      </View>

      {permissionGranted && !manualMode && (
        <>
          <MapView
            style={StyleSheet.absoluteFillObject}
            region={region}
            showsUserLocation
            onPress={handlePress}
            showsMyLocationButton={true}
            customMapStyle={Platform.OS === 'android' && colors.dark ? mapDarkStyle : []}
          >
            {selectedLocation && <Marker coordinate={selectedLocation} />}
          </MapView>

          <View style={styles.manualToggleContainer}>
            <Button mode="contained" onPress={() => setManualMode(true)}>
              Enter manually
            </Button>
          </View>

          {selectedLocation && (
            <View style={styles.confirmContainer}>
              <Button mode="contained" onPress={handleConfirm} style={styles.confirmButton}>
                Confirm Location
              </Button>
            </View>
          )}
        </>
      )}

      {manualMode && (
        <View style={[styles.manualFormContainer, { backgroundColor: colors.colors.surface }]}>
          <TextInput
            label="Address"
            mode="outlined"
            value={manualAddress}
            onChangeText={(text) => {
              setManualAddress(text);
              if (errors.address) setErrors((prev) => ({ ...prev, address: '' }));
            }}
            style={styles.input}
            error={!!errors.address}
          />
          {errors.address && <Text style={styles.errorText}>{errors.address}</Text>}

          <TextInput
            label="City"
            mode="outlined"
            value={manualCity}
            onChangeText={(text) => {
              setManualCity(text);
              if (errors.city) setErrors((prev) => ({ ...prev, city: '' }));
            }}
            style={styles.input}
            error={!!errors.city}
          />
          {errors.city && <Text style={styles.errorText}>{errors.city}</Text>}

          <Button mode="contained" onPress={handleConfirm} style={styles.confirmButton}>
            Submit Address
          </Button>

          {permissionGranted && (
            <Button mode="outlined" onPress={() => setManualMode(false)} style={{ marginTop: 16 }}>
              Use map instead
            </Button>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  confirmContainer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  confirmButton: {
    width: '100%',
    borderRadius: 12,
    paddingVertical: 6,
  },
  backButtonContainer: {
    position: 'absolute',
    top: 40,
    left: 16,
    zIndex: 10,
    marginTop: 8,
  },
  manualFormContainer: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
  },
  input: {
    marginBottom: 16,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: -10,
    marginBottom: 8,
    textAlign: 'left',
    width: '100%',
    paddingLeft: 4,
  },
  manualToggleContainer: {
    position: 'absolute',
    top: 40,
    right: 16,
    zIndex: 10,
    marginTop: 16,
  },
});
