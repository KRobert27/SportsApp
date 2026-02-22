import {
  createEvent,
  fetchEventById,
  fetchMyEvents,
  fetchNearbyEvents,
  getJoinedEvents,
  getPastEvents,
} from '@/api/events.api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { joinEvent, leaveEvent, deleteEvent } from '@/api/events.api';

export const useCreateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-events'] });
    },
  });
};

export const useNearbyEvents = (lat: number, lng: number, sportId?: number, eventDate?: string, radius?: number) => {
  return useQuery({
    queryKey: ['nearby-events', lat, lng, sportId, eventDate, radius],
    queryFn: () => fetchNearbyEvents(lat, lng, sportId, eventDate, radius),
    enabled: lat !== 0 && lng !== 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};

export const useMyEvents = () => {
  return useQuery({
    queryKey: ['my-events'],
    queryFn: fetchMyEvents,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};

export const useEventById = (id: number) => {
  return useQuery({
    queryKey: ['event', id],
    queryFn: () => fetchEventById(id),
    enabled: !!id,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchInterval: 5000,
    refetchOnReconnect: true,
  });
};

export const useJoinEvent = (eventId: number, options = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => joinEvent(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event', eventId] });
      queryClient.invalidateQueries({ queryKey: ['my-events'] });
      queryClient.invalidateQueries({ queryKey: ['joined-events'] });
    },
    ...options,
  });
};

export const useJoinedEvents = () => {
  return useQuery({
    queryKey: ['joined-events'],
    queryFn: () => getJoinedEvents(),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};

export const useLeaveEvent = (eventId: number, options = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => leaveEvent(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event', eventId] });
      queryClient.invalidateQueries({ queryKey: ['my-events'] });
      queryClient.refetchQueries({ queryKey: ['joined-events'] });
    },
    ...options,
  });
};

export const useDeleteEvent = (eventId: number, options = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteEvent(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-events'] });
      queryClient.invalidateQueries({ queryKey: ['event', eventId] });
    },
    ...options,
  });
};

export const usePastEvents = () => {
  return useQuery({
    queryKey: ['past-events'],
    queryFn: getPastEvents,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};
