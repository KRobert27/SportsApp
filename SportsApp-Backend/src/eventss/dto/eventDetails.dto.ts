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
