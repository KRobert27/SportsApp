import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateReviewDto } from './dto/createReview.dto';
import { ReviewResponseDto } from './dto/responeReview.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async createReview(reviewerId: number, dto: CreateReviewDto) {
    if (reviewerId === dto.reviewedId) {
      throw new BadRequestException('You cannot review yourself');
    }

    const reviewedUser = await this.prisma.users.findUnique({
      where: { id: dto.reviewedId },
    });

    if (!reviewedUser) {
      throw new NotFoundException('Reviewed user does not exist');
    }

    return this.prisma.reviews.create({
      data: {
        rating: dto.rating,
        comment: dto.comment,
        reviewerId,
        reviewedId: dto.reviewedId,
      },
      include: {
        reviewed: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });
  }

  async getReviewsForUser(userId: number): Promise<ReviewResponseDto[]> {
    const reviews = await this.prisma.reviews.findMany({
      where: { reviewedId: userId },
      orderBy: { createdAt: 'desc' },
      include: {
        reviewer: {
          select: {
            id: true,
            fullname: true,
            avatarFilename: true,
          },
        },
      },
    });

    return reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
      reviewer: {
        id: review.reviewer.id,
        fullname: review.reviewer.fullname,
        avatarFilename: review.reviewer.avatarFilename,
      },
    }));
  }
}
