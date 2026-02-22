import authApi from './auth.api';

export const getMessages = async (eventId: number) => {
  const response = await authApi.get(`/events/${eventId}/messages`);
  return response.data;
};

export const sendMessage = async (eventId: number, text: string) => {
  const response = await authApi.post(`/events/${eventId}/messages`, { text });
  return response.data;
};
