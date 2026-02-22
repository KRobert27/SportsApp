import { useState, useEffect } from 'react';
import { Text, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { useTheme } from 'react-native-paper';

type RadiusSliderProps = {
  value: number;
  onChange: (val: number) => void;
};

export default function RadiusSlider({ value, onChange }: RadiusSliderProps) {
  const { colors } = useTheme();
  const [tempValue, setTempValue] = useState(value);

  useEffect(() => {
    setTempValue(value);
  }, [value]);

  return (
    <>
      <Text style={[styles.inputLabel, { color: colors.onSurface }]}>Search Radius: {tempValue} km</Text>
      <Slider
        style={{ width: '100%', height: 40 }}
        minimumValue={5}
        maximumValue={200}
        step={5}
        minimumTrackTintColor={colors.primary}
        maximumTrackTintColor={colors.outline}
        thumbTintColor={colors.primary}
        value={tempValue}
        onValueChange={(val) => setTempValue(val)}
        onSlidingComplete={(val) => onChange(val)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
    marginTop: 4,
  },
});
