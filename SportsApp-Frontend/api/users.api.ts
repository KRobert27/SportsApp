import commonApi from './common.api';
import authApi from './auth.api';

import { UserInDTO, UserLogInDTO, UserLogInResponse, UserOutDTO, UserUpdateData } from '../types/Users';

export const userSignup = async (data: UserInDTO): Promise<UserOutDTO> => {
  const response = await commonApi.post<UserOutDTO>('/auth/signup', data);
  return response.data;
};

export const userLogin = async (data: UserLogInDTO): Promise<UserLogInResponse> => {
  const response = await commonApi.post<UserLogInResponse>('/auth/login', data);
  return response.data;
};

export const logoutUser = async () => {
  return await authApi.post('/auth/logout');
};

export const getUserByUsername = async (username: string): Promise<UserOutDTO> => {
  const response = await authApi.get<UserOutDTO>(`/users/${username}`);
  return response.data;
};

export const getUserById = async (id: number): Promise<UserOutDTO> => {
  const response = await authApi.get<UserOutDTO>(`/users/by-id/${id}`);
  return response.data;
};

export const uploadAvatar = async (fileUri: string): Promise<{ avatarFilename: string; username: string }> => {
  const formData = new FormData();
  const filename = fileUri.split('/').pop();
  const extension = filename?.split('.').pop()?.split('?')[0] || 'jpg';
  console.log('Uploading avatar with filename:', filename, 'and extension:', extension);
  let mimeType: string;

  switch (extension) {
    case 'jpg':
      mimeType = 'image/jpeg';
      break;
    case 'jpeg':
      mimeType = 'image/jpeg';
      break;
    case 'png':
      mimeType = 'image/png';
      break;
    default:
      mimeType = 'application/octet-stream';
  }

  formData.append('file', {
    uri: fileUri,
    name: filename,
    type: mimeType,
  } as any);

  const response = await authApi.post('/users/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const updateUserProfile = async (data: UserUpdateData): Promise<UserOutDTO> => {
  const response = await authApi.patch<UserOutDTO>('/users/updateprofile', data);
  return response.data;
};
