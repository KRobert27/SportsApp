export class ReviewResponseDto {
  id: number;
  rating: number;
  comment: string;
  createdAt: Date;
  reviewer: {
    id: number;
    fullname: string;
    avatarFilename?: string | null;
  };
}
