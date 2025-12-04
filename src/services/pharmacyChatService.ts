// src/services/pharmacyChatService.ts
// Service for pharmacy chat using existing backend API

import api from './api';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { FIREBASE_CONFIG } from '../constants/config';

const initializeFirebase = (): Firestore => {
  if (!getApps().length) {
    initializeApp(FIREBASE_CONFIG);
  }
  return getFirestore();
};

export const db = initializeFirebase();

export interface Conversation {
  id: string;
  userId: string;
  pharmacyOwnerId: string;
  pharmacyId: string;
  pharmacyName?: string; // Populated from pharmacy data
  lastMessage: string;
  lastMessageType: 'text' | 'image' | 'text-image';
  lastMessageAt: any; // Firestore Timestamp
  lastMessageSenderId: string;
  lastMessageSenderType: 'user' | 'pharmacy-owner';
  unreadCountUser: number;
  unreadCountPharmacyOwner: number;
  status: 'active' | 'archived';
  createdAt: any;
  updatedAt: any;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderType: 'user' | 'pharmacy-owner';
  senderName: string;
  content: string;
  imageUrl?: string;
  type: 'text' | 'image' | 'text-image';
  status: 'sent' | 'delivered' | 'read';
  deliveredAt?: any;
  readAt?: any;
  createdAt: any;
}

/**
 * Get or create a conversation with a pharmacy
 */
export const getOrCreateConversation = async (
  userId: string,
  pharmacyOwnerId: string,
  pharmacyId: string
): Promise<Conversation> => {
  const response = await api.post('/chat/conversations', {
    userId,
    pharmacyOwnerId,
    pharmacyId,
  });
  return response.data;
};

/**
 * Get all conversations for the current user
 */
export const getUserConversations = async (userId: string): Promise<Conversation[]> => {
  const response = await api.get(`/chat/conversations/user/${userId}`);
  return response.data;
};

/**
 * Send a message
 */
export const sendMessage = async (
  conversationId: string,
  senderId: string,
  senderName: string,
  content?: string,
  imageUrl?: string
): Promise<Message> => {
  const payload: any = {
    conversationId,
    senderId,
    senderType: 'user',
    senderName,
  };

  // Only add content if it exists
  if (content) {
    payload.content = content;
  }

  // Only add imageUrl if it exists
  if (imageUrl) {
    payload.imageUrl = imageUrl;
  }

  const response = await api.post('/chat/messages', payload);
  return response.data;
};

/**
 * Get messages for a conversation (paginated)
 */
export const getMessages = async (
  conversationId: string,
  limit: number = 50,
  lastMessageId?: string
): Promise<Message[]> => {
  const params: any = { limit };
  if (lastMessageId) {
    params.lastMessageId = lastMessageId;
  }
  
  const response = await api.get(`/chat/conversations/${conversationId}/messages`, { params });
  return response.data;
};

/**
 * Upload chat image
 */
export const uploadChatImage = async (imageUri: string): Promise<string> => {
  const formData = new FormData();
  
  // Create file object from URI
  const filename = imageUri.split('/').pop() || 'image.jpg';
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : 'image/jpeg';
  
  formData.append('image', {
    uri: imageUri,
    name: filename,
    type,
  } as any);

  const response = await api.post('/chat/upload-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data.imageUrl;
};

/**
 * Mark messages as read
 */
export const markMessagesAsRead = async (
  conversationId: string,
  readerId: string
): Promise<void> => {
  await api.patch('/chat/messages/mark-read', {
    conversationId,
    readerId,
    readerType: 'user',
  });
};
