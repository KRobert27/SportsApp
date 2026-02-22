import { IsInt, IsNotEmpty, Max, Min } from 'class-validator';

export class CreateReviewDto {
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @IsNotEmpty()
  comment: string;

  @IsInt()
  reviewedId: number;
}
