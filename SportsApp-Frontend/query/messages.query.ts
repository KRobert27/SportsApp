import { getMessages, sendMessage } from '@/api/messages.api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const useMessages = (eventId: number) =>
  useQuery({
    queryKey: ['messages', eventId],
    queryFn: () => getMessages(eventId),
    refetchInterval: 5000,
  });

export const useSendMessage = (eventId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (text: string) => sendMessage(eventId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', eventId] });
    },
  });
};
