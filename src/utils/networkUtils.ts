// src/utils/networkUtils.ts
// Automatically detect laptop's local IP address

import { Platform } from 'react-native';
import * as Network from 'expo-network';

// 🔧 MANUAL BACKEND URL OVERRIDE
// Production backend URL (Vercel deployment)
export const MANUAL_BACKEND_URL = 'https://nest-project-sigma.vercel.app';
// For local development, use: 'http://192.168.0.103:3000'

/**
 * Get the local network IP address of the backend server
 * Automatically detects laptop's IP when running on physical device
 */
export const getBackendUrl = async (): Promise<string> => {
  // If manual URL is set, use it
  if (MANUAL_BACKEND_URL) {
    console.log('[Network] Using manual backend URL:', MANUAL_BACKEND_URL);
    return MANUAL_BACKEND_URL;
  }
  try {
    // For iOS Simulator and Android Emulator, localhost works
    if (__DEV__) {
      // Try to get the IP address
      const ip = await Network.getIpAddressAsync();
      
      // If we're on a real device (not emulator), use the gateway IP
      // This assumes your backend is running on the same network
      if (ip && !ip.startsWith('127.') && !ip.startsWith('10.0.2.')) {
        // Extract the base IP (assuming backend is on same subnet)
        const parts = ip.split('.');
        if (parts.length === 4) {
          // Common pattern: device is 192.168.1.X, backend is likely 192.168.1.Y
          // We'll use the device's gateway, which is typically where your laptop is
          console.log('[Network] Device IP:', ip);
          
          // Return with the base network (you may need to adjust the last octet)
          // For automatic detection, we'll try the common .1 gateway
          return `http://${parts[0]}.${parts[1]}.${parts[2]}.1:3000`;
        }
      }
    }
    
    // Fallback to localhost for emulators
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:3000'; // Android emulator special IP
    }
    
    return 'http://localhost:3000'; // iOS Simulator
  } catch (error) {
    console.error('[Network] Error detecting IP:', error);
    return 'http://localhost:3000';
  }
};
