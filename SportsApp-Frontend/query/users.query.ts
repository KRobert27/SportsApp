import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  userSignup,
  userLogin,
  getUserByUsername,
  uploadAvatar,
  updateUserProfile,
  getUserById,
} from '../api/users.api';
import { saveTokens, saveUser } from '@/utils/authStorage';
import { useAuth } from '@/contexts/authContext';

export const useUserSignup = () => {
  return useMutation({
    mutationFn: userSignup,
  });
};

export const useUserLogin = () => {
  const { setUser } = useAuth();
  return useMutation({
    mutationFn: userLogin,
    onSuccess: async (data) => {
      const { access_token, refresh_token, user } = data;
      await saveTokens(access_token, refresh_token);
      await saveUser(user);
      setUser(user);
    },
  });
};

export const useUserProfile = (username: string) => {
  return useQuery({
    queryKey: ['user-profile', username],
    queryFn: () => getUserByUsername(username),
    enabled: !!username,
  });
};

export const useUserById = (id: number) => {
  return useQuery({
    queryKey: ['user-by-id', id],
    queryFn: () => getUserById(id),
    enabled: !!id,
  });
};

export const useUploadAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadAvatar,
    onSuccess: (data) => {
      console.log('Avatar uploaded successfully:', data);
      queryClient.invalidateQueries({ queryKey: ['user-profile', data.username] });
    },
  });
};

export const useUpdateUserProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUserProfile,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['user-profile', data.username] });
    },
  });
};
