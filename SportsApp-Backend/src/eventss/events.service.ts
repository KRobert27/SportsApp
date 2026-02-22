import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/createEvent.dto';
import { MyEventResponseDTO } from './dto/myEvent.dto';
import { EventDetailsDTO } from './dto/eventDetails.dto';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateEventDto, userId: number) {
    const eventDateObj = new Date(dto.eventDate);

    const now = new Date();

    const startsAt = new Date(dto.startsAt);
    const endsAt = new Date(dto.endsAt);

    const eventDate = new Date(dto.eventDate);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (eventDate < today) {
      throw new BadRequestException('Event date cannot be in the past');
    }

    if (startsAt < now) {
      throw new BadRequestException('Start time cannot be in the past');
    }

    if (endsAt <= startsAt) {
      throw new BadRequestException('End time must be after start time');
    }

    const createdEvent = await this.prisma.events.create({
      data: {
        sportVariantId: dto.sportVariantId,
        eventDate: eventDateObj,
        startsAt: dto.startsAt.toString(),
        endsAt: dto.endsAt.toString(),
        locationLat: dto.locationLat,
        locationLng: dto.locationLng,
        address: dto.address,
        createdById: userId,
      },
    });
    await this.prisma.eventParticipants.create({
      data: {
        eventId: createdEvent.id,
        userId: userId,
      },
    });

    return {
      id: createdEvent.id,
      address: createdEvent.address,
      eventDate: createdEvent.eventDate,
      startsAt: createdEvent.startsAt,
      endsAt: createdEvent.endsAt,
      locationLat: createdEvent.locationLat,
      locationLng: createdEvent.locationLng,
      sportVariantId: createdEvent.sportVariantId,
    };
  }

  findAll(userId: number) {
    return this.prisma.events.findMany({
      where: {
        createdById: userId,
      },
      orderBy: {
        eventDate: 'asc',
      },
    });
  }
  async findNearbyUpcomingEvents(
    userId: number,
    lat: number,
    lng: number,
    sportId?: number,
    eventDate?: Date,
    radiusInKm = 15,
  ) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const earthRadiusKm = 6371;

    const all = await this.prisma.events.findMany({
      where: {
        createdById: { not: userId },
        startsAt: { gte: new Date() },
        ...(eventDate && {
          eventDate: {
            gte: new Date(new Date(eventDate).setHours(0, 0, 0, 0)),
            lte: new Date(new Date(eventDate).setHours(23, 59, 59, 999)),
          },
        }),
        ...(sportId && {
          sportVariant: {
            sportId: sportId,
          },
        }),
      },
      include: {
        sportVariant: {
          include: {
            sport: true,
          },
        },
        participants: true,
      },
    });

    return all
      .map((event) => {
        const dLat = (event.locationLat - lat) * (Math.PI / 180);
        const dLng = (event.locationLng - lng) * (Math.PI / 180);
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos(lat * (Math.PI / 180)) *
            Math.cos(event.locationLat * (Math.PI / 180)) *
            Math.sin(dLng / 2) ** 2;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = earthRadiusKm * c;

        const currentParticipants = event.participants.length;
        const maxParticipants = event.sportVariant.totalPlayers;
        const isFull = currentParticipants >= maxParticipants;

        return {
          id: event.id,
          address: event.address,
          eventDate: event.eventDate,
          startsAt: event.startsAt,
          endsAt: event.endsAt,
          locationLat: event.locationLat,
          locationLng: event.locationLng,
          sport: event.sportVariant.sport.name,
          variant: event.sportVariant.name,
          currentParticipants,
          availableSlots: maxParticipants - currentParticipants,
          isFull,
          distance,
        };
      })
      .filter((e) => e.distance <= radiusInKm)
      .sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime());
  }

  async getMyEvents(userId: number): Promise<MyEventResponseDTO[]> {
    const now = new Date();
    const events = await this.prisma.events.findMany({
      where: {
        createdById: userId,
        startsAt: {
          gte: now,
        },
      },
      include: {
        participants: true,
        sportVariant: {
          include: { sport: true },
        },
      },
      orderBy: {
        eventDate: 'asc',
      },
    });

    return events.map((event) => ({
      id: event.id,
      address: event.address,
      eventDate: event.eventDate,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      locationLat: event.locationLat,
      locationLng: event.locationLng,
      sport: event.sportVariant.sport.name,
      variant: event.sportVariant.name,
      currentParticipants: event.participants.length,
      availableSlots:
        event.sportVariant.totalPlayers - event.participants.length,
    }));
  }

  async getEventById(id: number): Promise<EventDetailsDTO> {
    const event = await this.prisma.events.findUnique({
      where: { id },
      include: {
        participants: {
          include: {
            user: true,
          },
        },
        createdBy: true,
        sportVariant: {
          include: {
            sport: true,
          },
        },
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const currentParticipants = event.participants.length;
    const maxParticipants = event.sportVariant.totalPlayers;

    return {
      id: event.id,
      address: event.address,
      eventDate: event.eventDate.toISOString(),
      startsAt: event.startsAt.toISOString(),
      endsAt: event.endsAt.toISOString(),
      locationLat: event.locationLat,
      locationLng: event.locationLng,
      sport: event.sportVariant.sport.name,
      variant: event.sportVariant.name,
      currentParticipants,
      availableSlots: maxParticipants - currentParticipants,
      ownerId: event.createdById,
      participants: event.participants.map((p) => ({
        id: p.user.id,
        fullname: p.user.fullname,
        avatarUrl: p.user.avatarFilename ?? null,
      })),
    };
  }

  async joinEvent(eventId: number, userId: number) {
    const event = await this.prisma.events.findUnique({
      where: { id: eventId },
      include: {
        participants: true,
        sportVariant: true,
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const now = new Date();
    if (event.startsAt < now) {
      throw new BadRequestException(
        'Cannot join an event that has already started or ended.',
      );
    }

    if (event.createdById === userId) {
      throw new BadRequestException('You cannot join your own event');
    }

    const alreadyParticipant = event.participants.some(
      (p) => p.userId === userId,
    );
    if (alreadyParticipant) {
      throw new BadRequestException('You are already in this event');
    }

    const maxParticipants = event.sportVariant.totalPlayers;
    const currentParticipants = event.participants.length;

    if (currentParticipants >= maxParticipants) {
      throw new BadRequestException('This event is already full');
    }

    await this.prisma.eventParticipants.create({
      data: {
        eventId,
        userId,
      },
    });

    return { message: 'Successfully joined the event', statusCode: 200 };
  }

  async leaveEvent(eventId: number, userId: number) {
    const event = await this.prisma.events.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const now = new Date();
    if (event.startsAt < now) {
      throw new BadRequestException(
        'Cannot leave an event that has already started or ended.',
      );
    }

    if (event.createdById === userId) {
      throw new ForbiddenException(
        'You are the owner, you cannot leave your own event',
      );
    }

    const participant = await this.prisma.eventParticipants.findUnique({
      where: {
        userId_eventId: {
          userId,
          eventId,
        },
      },
    });

    if (!participant) {
      throw new BadRequestException('You are not a participant of this event');
    }

    await this.prisma.eventParticipants.delete({
      where: {
        userId_eventId: {
          userId,
          eventId,
        },
      },
    });

    return { message: 'You have successfully left the event', statusCode: 200 };
  }

  async getJoinedEvents(userId: number): Promise<MyEventResponseDTO[]> {
    const events = await this.prisma.events.findMany({
      where: {
        startsAt: {
          gte: new Date(),
        },
        participants: {
          some: {
            userId: userId,
          },
        },
        createdById: {
          not: userId,
        },
      },
      orderBy: {
        eventDate: 'asc',
      },
      include: {
        participants: true,
        sportVariant: {
          include: {
            sport: true,
          },
        },
      },
    });

    return events.map((event) => ({
      id: event.id,
      address: event.address,
      eventDate: event.eventDate,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      locationLat: event.locationLat,
      locationLng: event.locationLng,
      sport: event.sportVariant.sport.name,
      variant: event.sportVariant.name,
      currentParticipants: event.participants.length,
      availableSlots:
        event.sportVariant.totalPlayers - event.participants.length,
    }));
  }

  async deleteEvent(eventId: number, userId: number) {
    const event = await this.prisma.events.findUnique({
      where: { id: eventId },
      include: {
        participants: true,
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.createdById !== userId) {
      throw new ForbiddenException('You can only delete events you created');
    }

    const now = new Date();
    if (event.startsAt < now) {
      throw new ForbiddenException('You cannot delete past events');
    }

    const joinedParticipants = event.participants.filter(
      (p) => p.userId !== userId,
    );
    if (joinedParticipants.length > 0) {
      throw new ForbiddenException(
        'You can only delete events if no one else has joined',
      );
    }

    await this.prisma.eventParticipants.deleteMany({
      where: {
        eventId,
      },
    });

    await this.prisma.events.delete({
      where: { id: eventId },
    });

    return { message: 'Event deleted successfully', statusCode: 200 };
  }

  async findPastEventsForUser(userId: number) {
    const now = new Date();

    const events = await this.prisma.events.findMany({
      where: {
        startsAt: { lt: now }, // itt történik a szűrés idő szerint
        OR: [
          { createdById: userId },
          {
            participants: {
              some: { userId: userId },
            },
          },
        ],
      },
      include: {
        sportVariant: {
          include: {
            sport: true,
          },
        },
        participants: true,
      },
    });

    return events.map((event) => {
      const currentParticipants = event.participants.length;
      const maxParticipants = event.sportVariant.totalPlayers;

      return {
        id: event.id,
        address: event.address,
        eventDate: event.eventDate,
        startsAt: event.startsAt,
        endsAt: event.endsAt,
        locationLat: event.locationLat,
        locationLng: event.locationLng,
        sport: event.sportVariant.sport.name,
        variant: event.sportVariant.name,
        currentParticipants,
        availableSlots: maxParticipants - currentParticipants,
        isFull: currentParticipants >= maxParticipants,
        isOwner: event.createdById === userId,
      };
    });
  }
}
