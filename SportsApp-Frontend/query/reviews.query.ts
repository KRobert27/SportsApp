import { getReviewsById, submitReview } from '@/api/reviews.api';
import { ReviewInput, Reviews } from '@/types/Reviews';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const useSubmitReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ReviewInput) => submitReview(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['user-profile', data.reviewed.username] });
      queryClient.invalidateQueries({ queryKey: ['user-by-id', data.reviewedId] });
    },
  });
};

export const useUserReviews = (id: number) => {
  return useQuery<Reviews[]>({
    queryKey: ['reviews', id],
    queryFn: () => getReviewsById(id),
    enabled: !!id,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: 1000 * 60 * 5,
  });
};
