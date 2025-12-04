// src/constants/config.ts

// Backend API Configuration
// Note: API_URL will be set dynamically by calling getBackendUrl() in api.ts
// This is just a fallback
export const API_URL = 'http://localhost:3000';


export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAr2R0JZCOxxcYph74n1FiCiOTy3x-Wl_E",
  authDomain: "medicines-ff743.firebaseapp.com",
  projectId: "medicines-ff743",
  storageBucket: "medicines-ff743.firebasestorage.app",
  messagingSenderId: "340902046401",
  appId: "1:340902046401:web:885bcef712ee0581f68240"
};

// Firestore Collection Names
export const COLLECTIONS = {
  USERS: 'users',
  PHARMACIES: 'pharmacies',
  MEDICINES: 'medicines',
  PHARMACY_MEDICINES: 'pharmacy-medicines',
  CONVERSATIONS: 'conversations',
  MESSAGES: 'messages',
  PHARMACY_OWNERS: 'pharmacy-owners',
};

// AsyncStorage Keys
export const STORAGE_KEYS = {
  USER_ID: '@user_id',
  USER_NAME: '@user_name',
  USER_EMAIL: '@user_email',
  USER_LOCATION: '@user_location',
  GEMINI_API_KEY: '@gemini_api_key',
  CHAT_HISTORY: '@chat_history',
};

// App Configuration
export const APP_CONFIG = {
  SEARCH_RADIUS_KM: 10, // Default search radius
  MAP_INITIAL_DELTA: {
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  },
  PAGINATION_LIMIT: 50,
  MAX_IMAGE_SIZE_MB: 5,
};

// Default Location (fallback if GPS fails)
export const DEFAULT_LOCATION = {
  latitude: 37.78825,
  longitude: -122.4324,
  address: 'San Francisco, CA',
};
