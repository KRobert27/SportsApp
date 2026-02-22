import { useLocalSearchParams, useRouter } from 'expo-router';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, useTheme, IconButton } from 'react-native-paper';
import MiniChat from '@/components/MiniChat';

export default function MiniChatScreen() {
  const { colors } = useTheme();
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.outline }]}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 8 }}>
          <IconButton icon="arrow-left" size={24} onPress={() => router.back()} iconColor={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.onBackground }]}>Event Chat</Text>
      </View>

      <MiniChat eventId={Number(eventId)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
});
