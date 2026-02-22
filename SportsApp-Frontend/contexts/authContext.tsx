import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { getAccessToken, getRefreshToken, getUser, clearAuthData } from '@/utils/authStorage';
import { router } from 'expo-router';
import { logoutUser } from '@/api/users.api';

type User = {
  id: number;
  username: string;
  email: string;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  useEffect(() => {
    const loadUser = async () => {
      const accessToken = await getAccessToken();
      const refreshToken = await getRefreshToken();
      const storedUser = await getUser();

      if (accessToken && refreshToken && storedUser) {
        setUser(storedUser);
      } else {
        await clearAuthData();
        setUser(null);
      }

      setIsLoading(false);
    };

    loadUser();
  }, []);

  const logout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error('Logout error:', err);
    }

    await clearAuthData();
    setUser(null);
    router.replace('/(auth)/signin');
  };

  return (
    <AuthContext.Provider value={{ user, setUser, isAuthenticated, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
