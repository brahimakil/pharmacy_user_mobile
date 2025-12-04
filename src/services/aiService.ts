// src/services/aiService.ts
// AI Assistant service using Gemini with context about medicines and pharmacies

import { GoogleGenAI } from '@google/genai';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { initializeApp, getApps } from 'firebase/app';
import { FIREBASE_CONFIG } from '../constants/config';
import { getAllPharmacies, getAllMedicines, searchPharmaciesByMedicine } from './firestoreService';
import { isPharmacyOpen } from '../utils/workingHours';
import { calculateDistance } from '../utils/distance';
import AsyncStorage from '@react-native-async-storage/async-storage';

let storage: any;

const initializeFirebase = () => {
  if (!getApps().length) {
    initializeApp(FIREBASE_CONFIG);
  }
  storage = getStorage();
};

initializeFirebase();

/**
 * Upload image to Firebase Storage
 */
const uploadImage = async (imageUri: string, userId: string): Promise<string> => {
  try {
    const response = await fetch(imageUri);
    const blob = await response.blob();
    
    const filename = `chat-images/${userId}/${Date.now()}.jpg`;
    const storageRef = ref(storage, filename);
    
    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);
    
    return downloadURL;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw new Error('Failed to upload image');
  }
};

/**
 * Build context about available pharmacies and medicines
 */
const buildContext = async (user: any): Promise<string> => {
  try {
    const [pharmacies, medicines] = await Promise.all([
      getAllPharmacies(),
      getAllMedicines(),
    ]);

    // Get open pharmacies
    const openPharmacies = pharmacies.filter(p => isPharmacyOpen(p.workingHours));

    // Calculate distances if user has location
    let nearbyPharmacies = pharmacies;
    if (user?.location) {
      nearbyPharmacies = pharmacies
        .map(pharmacy => ({
          ...pharmacy,
          distance: calculateDistance(
            user.location.latitude,
            user.location.longitude,
            pharmacy.location.latitude,
            pharmacy.location.longitude
          ),
        }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 10); // Top 10 nearest
    }

    let context = `You are a helpful medical assistant for a pharmacy finder app. Here is the current context:\n\n`;
    
    context += `AVAILABLE MEDICINES (${medicines.length} total):\n`;
    medicines.slice(0, 20).forEach(med => {
      context += `- ${med.title}: ${med.description || 'No description'}\n`;
    });
    
    context += `\nREGISTERED PHARMACIES (${pharmacies.length} total):\n`;
    context += `- Currently OPEN: ${openPharmacies.length} pharmacies\n`;
    
    if (user?.location) {
      context += `\nNEARBY PHARMACIES (user's location: ${user.location.latitude.toFixed(4)}, ${user.location.longitude.toFixed(4)}):\n`;
      nearbyPharmacies.slice(0, 5).forEach(pharmacy => {
        const isOpen = isPharmacyOpen(pharmacy.workingHours);
        context += `- ${pharmacy.title}: ${pharmacy.distance.toFixed(2)} km away, ${isOpen ? 'OPEN' : 'CLOSED'}, Status: ${pharmacy.status}\n`;
      });
    } else {
      context += `\nUser location not available. Cannot calculate distances.\n`;
    }

    context += `\nINSTRUCTIONS:\n`;
    context += `- Provide accurate, helpful medical information\n`;
    context += `- Be concise and friendly\n`;
    context += `- If asked about medicine availability, use the pharmacy data above\n`;
    context += `- If asked about open pharmacies, reference the open/closed status\n`;
    context += `- If asked about closest pharmacy, use the distance data\n`;
    context += `- For medical advice, always recommend consulting a healthcare professional\n`;
    context += `- If you don't have information about a specific medicine, say so clearly\n`;

    return context;
  } catch (error) {
    console.error('Error building context:', error);
    return 'You are a helpful medical assistant. Answer questions about medicines and pharmacies.';
  }
};

/**
 * Convert image URI to base64
 */
const imageToBase64 = async (imageUri: string): Promise<string> => {
  try {
    const response = await fetch(imageUri);
    const blob = await response.blob();
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        // Remove data:image/jpeg;base64, prefix
        const base64Data = base64.split(',')[1];
        resolve(base64Data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error converting image to base64:', error);
    throw new Error('Failed to process image');
  }
};

/**
 * Send message to Gemini AI with context
 */
export const sendMessageToAI = async (
  message: string,
  imageUri?: string,
  user?: any
): Promise<string> => {
  try {
    // Get API key from AsyncStorage
    const apiKey = await AsyncStorage.getItem('gemini_api_key');
    if (!apiKey) {
      throw new Error('Gemini API key not configured. Please set it in Profile settings.');
    }

    const ai = new GoogleGenAI({ apiKey });

    // Build context with current pharmacy/medicine data
    const context = await buildContext(user);

    // Prepare the message with context
    let fullMessage = `${context}\n\nUSER QUESTION: ${message}`;
    
    // If there's an image, add instruction to analyze it
    if (imageUri) {
      fullMessage = `${context}\n\nUSER QUESTION: ${message}\n\nThe user has uploaded an image of a medicine. Please identify the medicine name from the image and provide information about it.`;
    }

    // Build contents array
    const contents: any[] = [
      {
        role: 'user',
        parts: [{ text: fullMessage }],
      },
    ];

    // Add image if provided
    if (imageUri) {
      try {
        const imageBase64 = await imageToBase64(imageUri);
        contents[0].parts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: imageBase64,
          },
        });
      } catch (error) {
        console.error('Error processing image:', error);
        // Continue without image
      }
    }

    // Call Gemini API
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
    });

    return response.text || 'Sorry, I could not generate a response.';
  } catch (error: any) {
    console.error('Error calling Gemini AI:', error);
    
    if (error.message?.includes('API key')) {
      throw error;
    }
    
    throw new Error('Failed to get response from AI. Please try again.');
  }
};
