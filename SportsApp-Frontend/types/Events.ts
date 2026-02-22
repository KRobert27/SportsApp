export type CreateEventDTO = {
  sportVariantId: number;
  eventDate: string;
  address: string;
  locationLat: number;
  locationLng: number;
  startsAt: string;
  endsAt: string;
};

export type EventResponseDTO = {
  id: number;
  sportVariantId: number;
  eventDate: string;
  address: string;
  locationLat: number;
  locationLng: number;
  startsAt: string;
  endsAt: string;
  status: 'ACTIVE' | 'CANCELLED' | 'FINISHED';
  createdAt: string;
};

export type SportDTO = {
  id: number;
  name: string;
};

export type SportVariantDTO = {
  id: number;
  name: string;
  totalPlayers: number;
  sportId: number;
  sport: SportDTO;
};

export type NearbyEventResponseDTO = {
  id: number;
  address: string;
  eventDate: string;
  startsAt: string;
  endsAt: string;
  locationLat: number;
  locationLng: number;
  sport: string;
  variant: string;
  currentParticipants: number;
  availableSlots: number;
  distance: number;
  isFull: boolean;
};

export type MyEventResponseDTO = {
  id: number;
  address: string;
  eventDate: string;
  startsAt: string;
  endsAt: string;
  locationLat: number;
  locationLng: number;
  sport: string;
  variant: string;
  currentParticipants: number;
  availableSlots: number;
};
export type EventDetailsDTO = {
  id: number;
  address: string;
  eventDate: string;
  startsAt: string;
  endsAt: string;
  locationLat: number;
  locationLng: number;
  sport: string;
  variant: string;
  currentParticipants: number;
  availableSlots: number;
  ownerId: number;
  participants: {
    id: number;
    fullname: string;
    avatarUrl: string | null;
  }[];
};
export type PastEventDTO = {
  id: number;
  address: string;
  eventDate: string;
  startsAt: string;
  endsAt: string;
  locationLat: number;
  locationLng: number;
  sport: string;
  variant: string;
  currentParticipants: number;
  availableSlots: number;
  isFull: boolean;
  isOwner: boolean;
};
