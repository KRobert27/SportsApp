import { ReviewInput, Reviews } from '@/types/Reviews';
import authApi from './auth.api';

export const submitReview = async (data: ReviewInput) => {
  const response = await authApi.post('/reviews', data);
  return response.data;
};

export const getReviewsById = async (id: number): Promise<Reviews[]> => {
  const response = await authApi.get(`/reviews/${id}`);
  return response.data;
};
