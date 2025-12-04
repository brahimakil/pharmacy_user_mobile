// src/context/NotificationContext.tsx
// Real-time notification listener for medicine availability with system notifications

import React, { createContext, useContext, useEffect, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, collection, query, where, onSnapshot, Firestore, updateDoc, doc } from 'firebase/firestore';
import { FIREBASE_CONFIG } from '../constants/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';

// Configure how notifications should be handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

let app: FirebaseApp;
let db: Firestore;

// Initialize Firebase
const initializeFirebase = () => {
  if (getApps().length === 0) {
    app = initializeApp(FIREBASE_CONFIG);
  } else {
    app = getApps()[0];
  }
  db = getFirestore(app);
};

initializeFirebase();

interface NotificationContextType {
  notificationsEnabled: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;
}

const NotificationContext = createContext<NotificationContextType>({
  notificationsEnabled: true,
  setNotificationsEnabled: () => {},
});

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Request notification permissions on mount
  useEffect(() => {
    const requestPermissions = async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log('[Notifications] Permission not granted');
      } else {
        console.log('[Notifications] ✅ Permission granted');
      }
    };
    requestPermissions();
  }, []);

  // Load notification preference from AsyncStorage
  useEffect(() => {
    const loadPreference = async () => {
      try {
        const enabled = await AsyncStorage.getItem('notifications_enabled');
        if (enabled !== null) {
          setNotificationsEnabled(enabled === 'true');
        }
      } catch (error) {
        console.error('Error loading notification preference:', error);
      }
    };
    loadPreference();
  }, []);

  // Save notification preference to AsyncStorage
  const updateNotificationPreference = async (enabled: boolean) => {
    try {
      await AsyncStorage.setItem('notifications_enabled', enabled.toString());
      setNotificationsEnabled(enabled);
    } catch (error) {
      console.error('Error saving notification preference:', error);
    }
  };

  // Listen for real-time notification updates
  useEffect(() => {
    if (!user) {
      console.log('[Notifications] No user logged in');
      return;
    }

    if (!notificationsEnabled) {
      console.log('[Notifications] Notifications disabled by user');
      return;
    }

    console.log('[Notifications] Setting up real-time listener for user:', user.userId);
    console.log('[Notifications] Notifications enabled:', notificationsEnabled);

    // Query for notifications that have been triggered but not yet shown to user
    const notificationsQuery = query(
      collection(db, 'medicineNotifications'),
      where('userId', '==', user.userId),
      where('notified', '==', false)
    );

    // Set up real-time listener
    const unsubscribe = onSnapshot(
      notificationsQuery,
      async (snapshot) => {
        console.log('[Notifications] 📱 Snapshot received, size:', snapshot.size);
        console.log('[Notifications] Document changes:', snapshot.docChanges().length);
        
        // Check for documents that just changed
        snapshot.docChanges().forEach(async (change) => {
          console.log('[Notifications] Change type:', change.type);
          const data = change.doc.data();
          console.log('[Notifications] Document data:', {
            medicineName: data.medicineName,
            pharmacyName: data.pharmacyName,
            triggered: data.triggered,
            notified: data.notified,
          });
          
          // Show alert when backend triggers notification (triggered=true, notified=false)
          if (change.type === 'modified' && data.triggered === true && data.notified === false) {
            console.log('[Notifications] 🔔💊 SHOWING NOTIFICATION - Medicine Available!');
            console.log(`[Notifications] Medicine: ${data.medicineName} at ${data.pharmacyName}`);
            
            // Send local notification to notification tray
            await Notifications.scheduleNotificationAsync({
              content: {
                title: '💊 Medicine Available!',
                body: `${data.medicineName} is now available at ${data.pharmacyName}`,
                sound: true,
                priority: Notifications.AndroidNotificationPriority.HIGH,
              },
              trigger: null, // Show immediately
            });

            // Mark as notified in Firestore
            try {
              await updateDoc(doc(db, 'medicineNotifications', change.doc.id), {
                notified: true,
                notifiedAt: new Date(),
              });
              console.log('[Notifications] ✅ Marked as read:', change.doc.id);
            } catch (error) {
              console.error('[Notifications] ❌ Error marking notification as read:', error);
            }
          } else {
            console.log('[Notifications] Skipping - not triggered yet or already notified');
            console.log('[Notifications] triggered:', data.triggered, 'notified:', data.notified);
          }
        });
      },
      (error) => {
        console.error('[Notifications] ❌ Listener error:', error);
      }
    );

    // Cleanup listener on unmount or when user/preference changes
    return () => {
      console.log('[Notifications] Cleaning up listener');
      unsubscribe();
    };
  }, [user, notificationsEnabled]);

  return (
    <NotificationContext.Provider
      value={{
        notificationsEnabled,
        setNotificationsEnabled: updateNotificationPreference,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
