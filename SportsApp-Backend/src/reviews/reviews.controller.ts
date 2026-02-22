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
  Param,
  NotFoundException,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/createReview.dto';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async createReview(@Req() req, @Body() dto: CreateReviewDto) {
    const reviewerId = req.user.sub;
    return this.reviewsService.createReview(reviewerId, dto);
  }

  @Get(':userId')
  async getReviewsForUser(@Param('userId') userId: string) {
    const id = parseInt(userId, 10);
    const reviews = await this.reviewsService.getReviewsForUser(id);
    if (!reviews) throw new NotFoundException('No reviews found for this user');
    return reviews;
  }
}
