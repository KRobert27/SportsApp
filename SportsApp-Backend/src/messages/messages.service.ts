/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  private async isParticipant(
    eventId: number,
    userId: number,
  ): Promise<boolean> {
    const event = await this.prisma.events.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const isInParticipants = await this.prisma.eventParticipants.findFirst({
      where: { eventId, userId },
    });

    const isOwner = event.createdById === userId;

    return !!isInParticipants || isOwner;
  }

  async create(eventId: number, userId: number, dto: CreateMessageDto) {
    const allowed = await this.isParticipant(eventId, userId);
    if (!allowed)
      throw new ForbiddenException('You are not a participant of this event');

    return this.prisma.messages.create({
      data: {
        text: dto.text,
        senderId: userId,
        eventId: eventId,
      },
    });
  }

  async findByEvent(eventId: number, userId: number) {
    const allowed = await this.isParticipant(eventId, userId);
    if (!allowed)
      throw new ForbiddenException('You are not a participant of this event');

    return this.prisma.messages.findMany({
      where: { eventId },
      include: {
        sender: {
          select: {
            id: true,
            fullname: true,
            avatarFilename: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }
}
