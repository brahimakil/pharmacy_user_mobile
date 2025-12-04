// src/services/authService.ts
// User authentication service (sign up via backend API)

import api from './api';
import { User } from '../types';

interface SignUpData {
  name: string;
  email: string;
  password: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
}

export const authService = {
  // Sign up a new user
  signUp: async (data: SignUpData): Promise<User> => {
    const response = await api.post('/admin/users', data);
    return response.data;
  },

  // Login with email and password
  login: async (email: string, password: string): Promise<User> => {
    const response = await api.post('/admin/users/login', { email, password });
    return response.data;
  },

  // Get user by ID
  getUserById: async (userId: string): Promise<User> => {
    const response = await api.get(`/admin/users/${userId}`);
    return response.data;
  },

  // Update user location
  updateUserLocation: async (
    userId: string,
    location: {
      latitude: number;
      longitude: number;
      address?: string;
    }
  ): Promise<User> => {
    const response = await api.patch(`/admin/users/${userId}`, {
      location,
    });
    return response.data;
  },

  // Update user profile (name, email, location)
  updateProfile: async (
    userId: string,
    updates: {
      name?: string;
      email?: string;
      location?: {
        latitude: number;
        longitude: number;
        address?: string;
      };
    }
  ): Promise<User> => {
    console.log('[authService.updateProfile] Called with:', { userId, updates });
    try {
      const response = await api.patch(`/admin/users/${userId}`, updates);
      console.log('[authService.updateProfile] Success:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[authService.updateProfile] Error:', error.message);
      console.error('[authService.updateProfile] Error details:', error.response?.data || error);
      throw error;
    }
  },
};
