/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Get,
  ValidationPipe,
  UsePipes,
  BadRequestException,
  Param,
  ParseIntPipe,
  Delete,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/createEvent.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @UsePipes(new ValidationPipe({ transform: true }))
  async create(@Body() dto: CreateEventDto, @Req() req: any) {
    const userId = req.user.sub;
    return this.eventsService.create(dto, userId);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Req() req: any) {
    const userId = req.user.sub;
    return this.eventsService.findAll(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('nearby')
  async getNearbyEvents(@Req() req: any) {
    const userId = req.user.sub;
    const { lat, lng, sportId, eventDate, radius } = req.query;

    if (!lat || !lng) {
      throw new BadRequestException('Latitude and longitude are required');
    }

    return this.eventsService.findNearbyUpcomingEvents(
      userId,
      parseFloat(lat),
      parseFloat(lng),
      sportId ? parseInt(sportId) : undefined,
      eventDate ? new Date(eventDate) : undefined,
      radius ? parseInt(radius) : undefined,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('past')
  async getPastEvents(@Req() req: any) {
    const userId = req.user.sub;
    return this.eventsService.findPastEventsForUser(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('mine')
  async getMyEvents(@Req() req: any) {
    const userId = req.user.sub;
    return this.eventsService.getMyEvents(userId);
  }

  @Get('joined')
  @UseGuards(JwtAuthGuard)
  getJoinedEvents(@Req() req: any) {
    const userId = req.user.sub;
    return this.eventsService.getJoinedEvents(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getEventById(@Param('id', ParseIntPipe) id: number) {
    return this.eventsService.getEventById(id);
  }
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteEvent(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const userId = req.user.sub;
    return this.eventsService.deleteEvent(id, userId);
  }

  @Post(':id/join')
  @UseGuards(JwtAuthGuard)
  async joinEvent(@Param('id', ParseIntPipe) eventId: number, @Req() req: any) {
    const userId = req.user.sub;
    return this.eventsService.joinEvent(eventId, userId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id/leave')
  async leaveEvent(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const userId = req.user.sub;
    return this.eventsService.leaveEvent(id, userId);
  }
}
