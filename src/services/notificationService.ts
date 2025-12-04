// src/services/notificationService.ts
// Service for managing medicine availability notifications

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, collection, addDoc, query, where, getDocs, doc, updateDoc, deleteDoc, Firestore } from 'firebase/firestore';
import { FIREBASE_CONFIG } from '../constants/config';

let app: FirebaseApp;
let db: Firestore;

// Initialize Firebase
const initializeFirebase = () => {
  if (!getApps().length) {
    app = initializeApp(FIREBASE_CONFIG);
  } else {
    app = getApps()[0];
  }
  db = getFirestore(app);
};

// Ensure Firebase is initialized
initializeFirebase();

const NOTIFICATIONS_COLLECTION = 'medicineNotifications';

export interface MedicineNotification {
  id?: string;
  userId: string;
  pharmacyId: string;
  pharmacyName: string;
  medicineName: string;
  subscribedAt: Date;
  notified: boolean;
}

/**
 * Subscribe user to medicine availability notifications
 */
export const subscribeMedicineNotification = async (
  userId: string,
  pharmacyId: string,
  pharmacyName: string,
  medicineName: string
): Promise<void> => {
  try {
    // Check if already subscribed
    const existing = await getUserMedicineNotification(userId, pharmacyId, medicineName);
    if (existing) {
      throw new Error('Already subscribed to this notification');
    }

    await addDoc(collection(db, NOTIFICATIONS_COLLECTION), {
      userId,
      pharmacyId,
      pharmacyName,
      medicineName,
      subscribedAt: new Date(),
      notified: false,
      triggered: false, // Will be set to true by backend when medicine becomes available
    });
  } catch (error) {
    console.error('Error subscribing to notification:', error);
    throw error;
  }
};

/**
 * Get user's notification subscription for a specific medicine at a pharmacy
 */
export const getUserMedicineNotification = async (
  userId: string,
  pharmacyId: string,
  medicineName: string
): Promise<MedicineNotification | null> => {
  try {
    const q = query(
      collection(db, NOTIFICATIONS_COLLECTION),
      where('userId', '==', userId),
      where('pharmacyId', '==', pharmacyId),
      where('medicineName', '==', medicineName),
      where('notified', '==', false)
    );

    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data(),
    } as MedicineNotification;
  } catch (error) {
    console.error('Error fetching notification:', error);
    return null;
  }
};

/**
 * Unsubscribe from medicine availability notification
 */
export const unsubscribeMedicineNotification = async (
  notificationId: string
): Promise<void> => {
  try {
    await deleteDoc(doc(db, NOTIFICATIONS_COLLECTION, notificationId));
  } catch (error) {
    console.error('Error unsubscribing from notification:', error);
    throw error;
  }
};

/**
 * Get all active notifications for a user
 */
export const getUserNotifications = async (
  userId: string
): Promise<MedicineNotification[]> => {
  try {
    const q = query(
      collection(db, NOTIFICATIONS_COLLECTION),
      where('userId', '==', userId),
      where('notified', '==', false)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as MedicineNotification[];
  } catch (error) {
    console.error('Error fetching user notifications:', error);
    return [];
  }
};

/**
 * Mark notification as sent
 */
export const markNotificationSent = async (
  notificationId: string
): Promise<void> => {
  try {
    await updateDoc(doc(db, NOTIFICATIONS_COLLECTION, notificationId), {
      notified: true,
      notifiedAt: new Date(),
    });
  } catch (error) {
    console.error('Error marking notification as sent:', error);
    throw error;
  }
};
