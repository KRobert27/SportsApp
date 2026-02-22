import * as SecureStore from 'expo-secure-store';

export const saveTokens = async (accessToken: string, refreshToken: string) => {
  await SecureStore.setItemAsync('accessToken', accessToken);
  await SecureStore.setItemAsync('refreshToken', refreshToken);
};

export const saveUser = async (user: { id: number; username: string; email: string }) => {
  await SecureStore.setItemAsync('user', JSON.stringify(user));
};

export const getAccessToken = async () => await SecureStore.getItemAsync('accessToken');
export const getRefreshToken = async () => await SecureStore.getItemAsync('refreshToken');
export const getUser = async () => {
  const user = await SecureStore.getItemAsync('user');
  return user ? JSON.parse(user) : null;
};

export const clearAuthData = async () => {
  await SecureStore.deleteItemAsync('accessToken');
  await SecureStore.deleteItemAsync('refreshToken');
  await SecureStore.deleteItemAsync('user');
};
