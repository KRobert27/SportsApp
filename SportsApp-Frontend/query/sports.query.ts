import { useQuery } from '@tanstack/react-query';
import { getAllSports, getVariantsBySportId } from '../api/sports.api';

export const useAllSports = () => {
  return useQuery({
    queryKey: ['all-sports'],
    queryFn: getAllSports,
  });
};

export const useSportVariants = (sportId: number) => {
  return useQuery({
    queryKey: ['sport-variants', sportId],
    queryFn: () => getVariantsBySportId(sportId),
    enabled: !!sportId,
  });
};
