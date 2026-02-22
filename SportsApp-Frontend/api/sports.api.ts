import commonApi from './common.api';
import { SportDto, SportVariantDto } from '../types/Sports';

export const getAllSports = async (): Promise<SportDto[]> => {
  const response = await commonApi.get<SportDto[]>('/sports');
  return response.data;
};

export const getVariantsBySportId = async (sportId: number): Promise<SportVariantDto[]> => {
  const response = await commonApi.get<SportVariantDto[]>(`/sports/${sportId}/variants`);
  return response.data;
};
