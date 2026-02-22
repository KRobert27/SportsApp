import axios from 'axios';
import { getAccessToken, getRefreshToken, getUser, saveTokens, saveUser, clearAuthData } from '@/utils/authStorage';
import Constants from 'expo-constants';

const PUBLIC_API_KEY = Constants.expoConfig?.extra?.API_URL;

const authApi = axios.create({
  baseURL: `http://${PUBLIC_API_KEY}:3000/`,
  headers: {
    'Content-Type': 'application/json',
  },
});

authApi.interceptors.request.use(async (config) => {
  const accessToken = await getAccessToken();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

authApi.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;
    if (err.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await getRefreshToken();
        const user = await getUser();
        if (!refreshToken || !user) throw new Error('No refresh token');

        const refreshRes = await axios.post(`http://${PUBLIC_API_KEY}:3000/auth/refresh`, {
          userId: user.id,
          refreshToken,
        });

        const { access_token, refresh_token, user: refreshedUser } = refreshRes.data;

        await saveTokens(access_token, refresh_token);
        await saveUser(refreshedUser);

        originalRequest.headers.Authorization = `Bearer ${access_token}`;
        return authApi(originalRequest);
      } catch (refreshErr) {
        await clearAuthData();
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(err);
  },
);

export default authApi;
