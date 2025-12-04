// src/types/index.ts
// TypeScript interfaces matching backend Firestore entities

export interface User {
  id: string;
  name: string;
  email: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  status: 'active' | 'banned';
  createdAt: Date;
  updatedAt: Date;
}

export interface Pharmacy {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  location: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  ownerId: string;
  workingHours: {
    day: string; // e.g., "Monday", "Tuesday"
    isOpen: boolean;
    openTime?: string; // e.g., "08:00"
    closeTime?: string; // e.g., "20:00"
  }[];
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface Medicine {
  id: string;
  title: string;
  description: string;
  frontImageUrl: string;
  backImageUrl: string;
  status: 'available' | 'unavailable';
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface PharmacyMedicine {
  id: string;
  pharmacyId: string;
  medicineId: string;
  // Denormalized medicine object
  medicine?: {
    id: string;
    title: string;
    description: string;
    frontImageUrl: string;
    backImageUrl: string;
  };
  status: 'available' | 'unavailable';
  addedAt: Date;
  updatedAt: Date;
  addedBy: string;
}

export interface Conversation {
  id: string;
  userId: string;
  pharmacyOwnerId: string;
  pharmacyId: string;
  // Last message preview
  lastMessage: string;
  lastMessageType: 'text' | 'image' | 'text-image';
  lastMessageAt: Date;
  lastMessageSenderId: string;
  lastMessageSenderType: 'user' | 'pharmacy-owner';
  // Unread counts
  unreadCountUser: number;
  unreadCountPharmacyOwner: number;
  status: 'active' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  conversationId: string;
  // Sender info
  senderId: string;
  senderType: 'user' | 'pharmacy-owner';
  senderName: string;
  // Content
  content: string;
  imageUrl?: string;
  type: 'text' | 'image' | 'text-image';
  // Status
  status: 'sent' | 'delivered' | 'read';
  deliveredAt?: Date;
  readAt?: Date;
  createdAt: Date;
}

// Extended types for UI
export interface PharmacyWithDistance extends Pharmacy {
  distance?: number; // in kilometers
  isOpen?: boolean; // calculated from workingHours
}

export interface PharmacyMedicineWithDetails extends PharmacyMedicine {
  pharmacy?: Pharmacy;
  distanceToUser?: number;
}

// Auth types
export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

// Chat types
export interface ConversationWithPharmacy extends Conversation {
  pharmacyName?: string;
  pharmacyImage?: string;
}
