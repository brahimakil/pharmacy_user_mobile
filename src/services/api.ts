// src/services/api.ts
// Axios instance for backend API calls

import axios from 'axios';
import { getBackendUrl } from '../utils/networkUtils';

// Create axios instance with dynamic baseURL
const api = axios.create({
  timeout: 15000, // 15 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Initialize baseURL immediately (synchronous)
let baseUrlPromise: Promise<void> | null = null;

const ensureBaseUrl = async () => {
  if (!baseUrlPromise) {
    baseUrlPromise = (async () => {
      const backendUrl = await getBackendUrl();
      api.defaults.baseURL = backendUrl;
      console.log('[API] Backend URL set to:', backendUrl);
    })();
  }
  await baseUrlPromise;
};

// Request interceptor - ensure baseURL is set before making request
api.interceptors.request.use(
  async (config) => {
    await ensureBaseUrl();
    
    // Ensure baseURL is set on the config object (not just defaults)
    if (!config.baseURL) {
      config.baseURL = api.defaults.baseURL;
    }
    
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    console.log(`[API Request] Headers:`, config.headers);
    console.log(`[API Request] Data:`, config.data);
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      console.error('[API Error]', error.response.data);
    } else if (error.request) {
      console.error('[Network Error] No response received');
    } else {
      console.error('[Error]', error.message);
    }
    return Promise.reject(error);
  }
);

export default api;
