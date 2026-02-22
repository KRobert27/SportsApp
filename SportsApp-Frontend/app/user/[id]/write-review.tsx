import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Pressable, View } from 'react-native';
import { Text, Button, useTheme, TextInput } from 'react-native-paper';
import { useState } from 'react';
import StarRating from 'react-native-star-rating-widget';
import { Ionicons } from '@expo/vector-icons';
import { useSubmitReview } from '@/query/reviews.query';

export default function WriteReviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();

  const [rating, setRating] = useState(3);
  const [text, setText] = useState('');

  const { mutate, isPending } = useSubmitReview();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!id) return;

    if (text.trim().length === 0) {
      setErrorMessage('Review cannot be empty.');
      return;
    }
    if (rating < 1 || rating > 5) {
      setErrorMessage('Rating must be between 1 and 5.');
      return;
    }
    setErrorMessage(null);

    mutate(
      { reviewedId: Number(id), rating, comment: text },
      {
        onSuccess: () => {
          router.back();
        },
        onError: (error: any) => {
          console.error('Error details:', error.response.data.message);

          if (
            error.response.data.statusCode === 401 ||
            error.response.data.statusCode === 403 ||
            error.response.data.statusCode === 500 ||
            (error.response.data.statusCode === 404 && error.response.data.message === 'Cannot POST /reviews')
          ) {
            setErrorMessage('An error occurred. Please try again later.');
          } else if (error.response.data.statusCode === 400 || error.response.data.statusCode === 404) {
            setErrorMessage(error.response.data.message || 'Invalid input. Please check your data.');
          }
        },
      },
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <Pressable onPress={() => router.back()} style={styles.backIcon}>
          <Ionicons name="arrow-back" size={28} color={colors.primary} />
        </Pressable>

        <Text style={styles.title}>Write a Review</Text>

        <View style={styles.ratingSection}>
          <Text style={[styles.ratingLabel, { color: colors.onBackground }]}>Your rating:</Text>
          <StarRating
            rating={rating}
            onChange={(value) => setRating(value === 0 ? 1 : value)}
            starSize={32}
            enableHalfStar={false}
          />

          <Text style={[styles.ratingValue, { color: colors.primary }]}>{rating} / 5</Text>
        </View>

        <TextInput
          placeholder="Write your review..."
          multiline
          numberOfLines={4}
          style={[styles.textInput, { backgroundColor: colors.surface, color: colors.onSurface }]}
          value={text}
          underlineColor="transparent"
          mode="outlined"
          theme={{ roundness: 16 }}
          onChangeText={(val) => {
            setText(val);
            if (val.trim().length > 0 && errorMessage === 'Review cannot be empty.') {
              setErrorMessage(null);
            }
          }}
          error={!!errorMessage}
        />
        {errorMessage && <Text style={{ color: '#d32f2f', marginTop: 4 }}>{errorMessage}</Text>}
        <Button
          mode="contained"
          style={styles.button}
          onPress={handleSubmit}
          disabled={text.trim().length === 0 || isPending}
          loading={isPending}
        >
          Submit Review
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  backIcon: {
    marginBottom: 12,
    alignSelf: 'flex-start',
  },
  title: {
    fontSize: 22,
    marginBottom: 30,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  ratingSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  ratingLabel: {
    fontSize: 16,
    marginBottom: 8,
  },
  ratingValue: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: '600',
  },
  textInput: {
    width: '100%',
    marginBottom: 16,
    paddingTop: 12,
  },
  button: {
    marginTop: 12,
  },
});
