export class MyEventResponseDTO {
  id: number;
  address: string;
  eventDate: Date;
  startsAt: Date;
  endsAt: Date;
  locationLat: number;
  locationLng: number;
  sport: string;
  variant: string;
  currentParticipants: number;
  availableSlots: number;
  isFull?: boolean;
}
