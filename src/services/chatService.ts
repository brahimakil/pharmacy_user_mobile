// src/services/chatService.ts
// Chat history management with Firestore

import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, addDoc, query, where, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import { FIREBASE_CONFIG } from '../constants/config';

let db: any;

const initializeFirebase = () => {
  if (!getApps().length) {
    initializeApp(FIREBASE_CONFIG);
  }
  db = getFirestore();
};

initializeFirebase();

const CHAT_COLLECTION = 'userChats';

interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  imageUrl?: string;
  timestamp: Date;
}

/**
 * Save a chat message to Firestore
 */
export const saveChatMessage = async (
  userId: string,
  message: ChatMessage
): Promise<void> => {
  try {
    await addDoc(collection(db, CHAT_COLLECTION), {
      userId,
      role: message.role,
      content: message.content,
      imageUrl: message.imageUrl || null,
      timestamp: Timestamp.fromDate(message.timestamp),
    });
  } catch (error) {
    console.error('Error saving chat message:', error);
    throw error;
  }
};

/**
 * Get chat history for a user
 */
export const getChatHistory = async (userId: string): Promise<ChatMessage[]> => {
  try {
    const q = query(
      collection(db, CHAT_COLLECTION),
      where('userId', '==', userId),
      orderBy('timestamp', 'asc')
    );

    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        role: data.role,
        content: data.content,
        imageUrl: data.imageUrl,
        timestamp: data.timestamp.toDate(),
      };
    });
  } catch (error) {
    console.error('Error fetching chat history:', error);
    return [];
  }
};
