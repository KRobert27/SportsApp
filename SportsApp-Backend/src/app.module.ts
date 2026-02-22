import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { SportsModule } from './sports/sports.module';
import { EventsModule } from './eventss/events.module';
import { ReviewsModule } from './reviews/reviews.module';
import { MessagesModule } from './messages/messages.module';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    AuthModule,
    SportsModule,
    EventsModule,
    ReviewsModule,
    MessagesModule,
  ],
})
export class AppModule {}
