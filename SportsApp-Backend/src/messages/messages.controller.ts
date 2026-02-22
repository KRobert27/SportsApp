/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { CreateMessageDto } from './dto/create-message.dto';

@Controller('events/:eventId/messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messageService: MessagesService) {}

  @Post()
  create(
    @Param('eventId', ParseIntPipe) eventId: number,
    @Req() req,
    @Body() dto: CreateMessageDto,
  ) {
    const userId = req.user.sub;
    return this.messageService.create(eventId, userId, dto);
  }

  @Get()
  findAll(@Param('eventId', ParseIntPipe) eventId: number, @Req() req) {
    const userId = req.user.sub;
    return this.messageService.findByEvent(eventId, userId);
  }
}
