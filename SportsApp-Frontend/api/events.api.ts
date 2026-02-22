import authApi from './auth.api';
import {
  CreateEventDTO,
  EventDetailsDTO,
  EventResponseDTO,
  MyEventResponseDTO,
  NearbyEventResponseDTO,
  PastEventDTO,
} from '../types/Events';

export const createEvent = async (data: CreateEventDTO): Promise<EventResponseDTO> => {
  const response = await authApi.post('/events', data);
  return response.data;
};

export const fetchNearbyEvents = async (
  latitude: number,
  longitude: number,
  sportId?: number,
  eventDate?: string,
  radius?: number,
): Promise<NearbyEventResponseDTO[]> => {
  const response = await authApi.get('/events/nearby', {
    params: {
      lat: latitude,
      lng: longitude,
      ...(sportId && { sportId }),
      ...(eventDate && { eventDate }),
      ...(radius && { radius }),
    },
  });
  return response.data;
};

export const fetchMyEvents = async (): Promise<MyEventResponseDTO[]> => {
  const response = await authApi.get('/events/mine');
  return response.data;
};

export const fetchEventById = async (id: number): Promise<EventDetailsDTO> => {
  const response = await authApi.get(`/events/${id}`);
  return response.data;
};

export const joinEvent = async (eventId: number): Promise<{ message: string }> => {
  const response = await authApi.post(`/events/${eventId}/join`);
  return response.data;
};

export const leaveEvent = async (eventId: number): Promise<{ message: string }> => {
  const response = await authApi.delete(`/events/${eventId}/leave`);
  return response.data;
};

export const getJoinedEvents = async (): Promise<MyEventResponseDTO[]> => {
  const response = await authApi.get('/events/joined');
  return response.data;
};
export const deleteEvent = async (eventId: number): Promise<{ message: string }> => {
  const response = await authApi.delete(`/events/${eventId}`);
  return response.data;
};

export const getPastEvents = async (): Promise<PastEventDTO[]> => {
  const response = await authApi.get('/events/past');
  return response.data;
};
