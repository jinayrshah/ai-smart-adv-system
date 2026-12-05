import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthResponse } from '../types/auth';
import { authService } from '../services/authService';
import { createSampleFarm, sampleCredentials } from '../lib/sampleFarm';
import { cacheProfile } from '../lib/farmerProfile';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<AuthResponse>;
  register: (identifier: string, password: string, type: 'email' | 'mobile') => Promise<AuthResponse>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
  resetPasswordRequest: (identifier: string) => Promise<void>;
  resetPasswordConfirm: (data: any) => Promise<void>;
  updateProfile: (data: { name: string; location: string; farmType: string }) => Promise<void>;
  /** Makes a throwaway account with a filled-in farm, for demos. */
  startSample: (lang: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = authService.getToken();
        if (token) {
          const profile = await authService.getProfile();
          if (profile) {
            setUser(profile);
          } else {
            setUser(null);
          }
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (identifier: string, password: string): Promise<AuthResponse> => {
    const response = await authService.login(identifier, password);
    setUser(response.user);
    return response;
  };

  const register = async (identifier: string, password: string, type: 'email' | 'mobile'): Promise<AuthResponse> => {
    const response = await authService.register(identifier, password, type);
    setUser(response.user);
    return response;
  };

  const changePassword = async (oldPassword: string, newPassword: string) => {
    await authService.changePassword(oldPassword, newPassword);
  };

  const resetPasswordRequest = async (identifier: string) => {
    await authService.resetPasswordRequest(identifier);
  };

  const resetPasswordConfirm = async (data: any) => {
    await authService.resetPasswordConfirm(data);
  };

  const updateProfile = async (data: { name: string; location: string; farmType: string }) => {
    const updatedUser = await authService.updateProfile(data);
    setUser(updatedUser);
  };

  const startSample = async (lang: string) => {
    const { identifier, password } = sampleCredentials();
    const { user: u } = await authService.register(identifier, password, 'email');
    // Save the farm before the app sees the user, so it opens on Today, not on farm setup.
    try {
      cacheProfile(u.id, await createSampleFarm(u.id, lang));
    } catch {
      setUser(u); // the account works; farm setup opens so the visitor can still go on
      return;
    }
    setUser(await authService.updateProfile({ name: 'Sample farmer', location: '', farmType: '' }).catch(() => u));
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      login, 
      register, 
      changePassword, 
      resetPasswordRequest, 
      resetPasswordConfirm, 
      updateProfile, 
      startSample,
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an Provider');
  }
  return context;
};
