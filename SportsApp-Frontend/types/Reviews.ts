export type ReviewInput = {
  reviewedId: number;
  rating: number;
  comment: string;
};

export type Reviews = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: {
    id: number;
    fullname: string;
    avatarFilename?: string | null;
  };
};
