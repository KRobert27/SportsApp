import { View, Text, TextInput, StyleSheet, FlatList, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useMessages, useSendMessage } from '@/query/messages.query';
import { useTheme } from 'react-native-paper';
import { useState, useRef } from 'react';
import { useAuth } from '@/contexts/authContext';
import { Image } from 'expo-image';
import Constants from 'expo-constants';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MiniChat({ eventId }: { eventId: number }) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [text, setText] = useState('');
  const { data: messages, isLoading } = useMessages(eventId);
  const { mutate: send, isPending } = useSendMessage(eventId);
  const listRef = useRef<FlatList>(null);
  const PUBLIC_API_KEY = Constants.expoConfig?.extra?.API_URL;

  const handleSend = () => {
    if (!text.trim()) return;
    send(text);
    setText('');
    setTimeout(() => listRef.current?.scrollToOffset({ offset: 0, animated: true }), 100);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 140 : 100}
      >
        <View style={{ flex: 1 }}>
          {isLoading ? (
            <Text style={{ color: colors.onSurface }}>Loading messages...</Text>
          ) : (
            <FlatList
              ref={listRef}
              data={messages?.slice().reverse()}
              keyExtractor={(item) => item.id.toString()}
              inverted
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const isOwn = item.sender.id === user?.id;

                return (
                  <View
                    style={[
                      styles.messageRow,
                      {
                        justifyContent: isOwn ? 'flex-end' : 'flex-start',
                        alignSelf: isOwn ? 'flex-end' : 'flex-start',
                      },
                    ]}
                  >
                    {!isOwn && (
                      <Image
                        source={
                          item.sender.avatarFilename
                            ? `http://${PUBLIC_API_KEY}:3000/uploads/${item.sender.avatarFilename}`
                            : `http://${PUBLIC_API_KEY}:3000/uploads/avatar_placeholder.jpg`
                        }
                        style={styles.avatar}
                        contentFit="cover"
                      />
                    )}
                    <View style={[styles.messageContent, isOwn && { alignItems: 'flex-end' }]}>
                      {!isOwn && (
                        <Text style={[styles.senderName, { color: colors.onSurface }]}>{item.sender.fullname}</Text>
                      )}
                      <View
                        style={[
                          styles.bubble,
                          {
                            backgroundColor: isOwn ? colors.primary : colors.surfaceVariant,
                            borderTopRightRadius: isOwn ? 0 : 16,
                            borderTopLeftRadius: isOwn ? 16 : 0,
                          },
                        ]}
                      >
                        <Text style={[styles.messageText, { color: isOwn ? colors.onPrimary : colors.onSurface }]}>
                          {item.text}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              }}
            />
          )}

          <View style={[styles.inputRow, { borderTopColor: colors.outline }]}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Write a message..."
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.outline,
                  color: colors.onSurface,
                },
              ]}
              placeholderTextColor={colors.outline}
              multiline
            />
            <Pressable
              onPress={handleSend}
              disabled={isPending || !text.trim()}
              style={[styles.sendButton, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.sendButtonText, { color: colors.onPrimary }]}>Send</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  listContent: {
    gap: 10,
    paddingBottom: 8,
    paddingHorizontal: 4,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    alignSelf: 'flex-start',
    maxWidth: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 8,
    backgroundColor: '#ccc',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 8,
    borderTopWidth: 1,
    borderColor: '#ccc',
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
    backgroundColor: 'white',
  },
  sendButton: {
    marginLeft: 8,
    backgroundColor: '#0078fe',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sendButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  messageWrapper: {
    maxWidth: '80%',
    flexDirection: 'column',
  },
  senderName: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  messageContent: {
    maxWidth: '80%',
    flexDirection: 'column',
  },
});
