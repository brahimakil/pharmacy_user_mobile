// src/context/AuthContext.tsx
// Authentication context with AsyncStorage persistence

import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions } from '@react-navigation/native';
import { authService } from '../services/authService';
import { getCurrentLocation } from '../utils/location';
import { STORAGE_KEYS } from '../constants/config';
import { AuthUser } from '../types';

// Navigation ref to navigate from context
let navigationRef: any = null;

export const setNavigationRef = (ref: any) => {
  navigationRef = ref;
};

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateLocation: () => Promise<void>;
  updateUserProfile: (updates: { name?: string; email?: string; location?: any }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user from AsyncStorage on app start
  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userId = await AsyncStorage.getItem(STORAGE_KEYS.USER_ID);
      const userName = await AsyncStorage.getItem(STORAGE_KEYS.USER_NAME);
      const userEmail = await AsyncStorage.getItem(STORAGE_KEYS.USER_EMAIL);
      const userLocationStr = await AsyncStorage.getItem(
        STORAGE_KEYS.USER_LOCATION
      );

      if (userId && userName && userEmail) {
        const location = userLocationStr ? JSON.parse(userLocationStr) : null;
        setUser({
          userId,
          name: userName,
          email: userEmail,
          location,
        });
      }
    } catch (error) {
      console.error('Error loading user from storage:', error);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (name: string, email: string, password: string) => {
    try {
      // Get user's location
      const location = await getCurrentLocation();

      // Create user in backend
      const newUser = await authService.signUp({
        name,
        email,
        password,
        location: location || undefined,
      });

      // Save to AsyncStorage
      await AsyncStorage.setItem(STORAGE_KEYS.USER_ID, newUser.id);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_NAME, newUser.name);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_EMAIL, newUser.email);
      if (newUser.location) {
        await AsyncStorage.setItem(
          STORAGE_KEYS.USER_LOCATION,
          JSON.stringify(newUser.location)
        );
      }

      // Update state
      setUser({
        userId: newUser.id,
        name: newUser.name,
        email: newUser.email,
        location: newUser.location,
      });

      // Navigate to Main screen - use setTimeout to ensure state update completes
      setTimeout(() => {
        if (navigationRef) {
          navigationRef.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Main' }],
            })
          );
        }
      }, 100);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Sign up failed');
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const existingUser = await authService.login(email, password);
      
      console.log('[AuthContext] Login response:', existingUser);
      console.log('[AuthContext] User name:', existingUser.name);
      console.log('[AuthContext] User email:', existingUser.email);

      // Save to AsyncStorage
      await AsyncStorage.setItem(STORAGE_KEYS.USER_ID, existingUser.id);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_NAME, existingUser.name);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_EMAIL, existingUser.email);
      if (existingUser.location) {
        await AsyncStorage.setItem(
          STORAGE_KEYS.USER_LOCATION,
          JSON.stringify(existingUser.location)
        );
      }

      // Update state
      setUser({
        userId: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
        location: existingUser.location,
      });

      // Navigate to Main screen - use setTimeout to ensure state update completes
      setTimeout(() => {
        if (navigationRef) {
          navigationRef.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Main' }],
            })
          );
        }
      }, 100);
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_ID);
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_NAME);
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_EMAIL);
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_LOCATION);
      
      // Update state
      setUser(null);

      // Navigate to Login screen - use setTimeout to ensure state update completes
      setTimeout(() => {
        if (navigationRef) {
          navigationRef.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            })
          );
        }
      }, 100);
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const updateLocation = async () => {
    try {
      if (!user) return;

      const location = await getCurrentLocation();
      if (location && user.userId) {
        await authService.updateUserLocation(user.userId, location);
        await AsyncStorage.setItem(
          STORAGE_KEYS.USER_LOCATION,
          JSON.stringify(location)
        );
        setUser({ ...user, location });
      }
    } catch (error) {
      console.error('Error updating location:', error);
    }
  };

  const updateUserProfile = async (updates: { name?: string; email?: string; location?: any }) => {
    try {
      if (!user) return;

      // Update in backend
      await authService.updateProfile(user.userId, updates);

      // Update AsyncStorage
      if (updates.name) {
        await AsyncStorage.setItem(STORAGE_KEYS.USER_NAME, updates.name);
      }
      if (updates.email) {
        await AsyncStorage.setItem(STORAGE_KEYS.USER_EMAIL, updates.email);
      }
      if (updates.location) {
        await AsyncStorage.setItem(STORAGE_KEYS.USER_LOCATION, JSON.stringify(updates.location));
      }

      // Update state
      setUser({
        ...user,
        name: updates.name || user.name,
        email: updates.email || user.email,
        location: updates.location || user.location,
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, signUp, login, logout, updateLocation, updateUserProfile }}
    >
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
