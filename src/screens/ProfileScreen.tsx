// src/screens/ProfileScreen.tsx
// Profile screen - User settings and preferences

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { user, logout, updateUserProfile } = useAuth();
  const { notificationsEnabled, setNotificationsEnabled } = useNotifications();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [updatingLocation, setUpdatingLocation] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [savingApiKey, setSavingApiKey] = useState(false);
  const [testingApiKey, setTestingApiKey] = useState(false);

  // Load Gemini API key and notification preference on mount
  React.useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const apiKey = await AsyncStorage.getItem('gemini_api_key');
      if (apiKey) setGeminiApiKey(apiKey);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleUpdateLocation = async () => {
    try {
      setUpdatingLocation(true);

      // Request location permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Location permission is required to update your location.'
        );
        return;
      }

      // Get current location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const newLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      // Update user profile with new location
      if (updateUserProfile) {
        await updateUserProfile({ location: newLocation });
        Alert.alert('Success', 'Location updated successfully!');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update location');
    } finally {
      setUpdatingLocation(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      if (updateUserProfile) {
        await updateUserProfile({ name, email });
        setIsEditingProfile(false);
        Alert.alert('Success', 'Profile updated successfully!');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    }
  };

  const handleSaveApiKey = async () => {
    try {
      setSavingApiKey(true);
      await AsyncStorage.setItem('gemini_api_key', geminiApiKey);
      Alert.alert('Success', 'Gemini API key saved successfully!');
    } catch (error) {
      console.error('Error saving API key:', error);
      Alert.alert('Error', 'Failed to save API key');
    } finally {
      setSavingApiKey(false);
    }
  };

  const handleTestApiKey = async () => {
    if (!geminiApiKey.trim()) {
      Alert.alert('Error', 'Please enter an API key first');
      return;
    }

    try {
      setTestingApiKey(true);
      
      // Dynamic import of Google GenAI
      const { GoogleGenAI } = await import('@google/genai');
      
      const ai = new GoogleGenAI({ apiKey: geminiApiKey });
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash-exp',
        contents: 'Say "API key is working!" in 5 words or less.',
      });
      
      const text = response.text;
      
      Alert.alert('Success', `API Key Test Passed!\n\nResponse: ${text}`);
    } catch (error: any) {
      console.error('Error testing API key:', error);
      Alert.alert(
        'Test Failed',
        error.message || 'Invalid API key or network error'
      );
    } finally {
      setTestingApiKey(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive', 
          onPress: () => {
            logout();
          }
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase() || '👤'}</Text>
        </View>
        <Text style={styles.userName}>{user?.name || 'User'}</Text>
        <Text style={styles.userEmail}>{user?.email || ''}</Text>
      </View>

      {/* Edit Profile Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          {!isEditingProfile && (
            <TouchableOpacity onPress={() => setIsEditingProfile(true)}>
              <Text style={styles.editButton}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>

        {isEditingProfile ? (
          <View style={styles.editForm}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
                placeholderTextColor="#9ca3af"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor="#9ca3af"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.editActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setIsEditingProfile(false);
                  setName(user?.name || '');
                  setEmail(user?.email || '');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.optionCard}
            onPress={handleUpdateLocation}
            disabled={updatingLocation}
          >
            <View style={styles.optionIconContainer}>
              <Text style={styles.optionIcon}>📍</Text>
            </View>
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Update Location</Text>
              <Text style={styles.optionDescription}>
                Refresh your current location for better results
              </Text>
            </View>
            {updatingLocation && <ActivityIndicator color="#10b981" />}
          </TouchableOpacity>
        )}
      </View>

      {/* Gemini API Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Gemini AI Assistant</Text>
        <View style={styles.apiKeyInputContainer}>
          <TextInput
            style={styles.apiKeyInput}
            value={geminiApiKey}
            onChangeText={setGeminiApiKey}
            placeholder="Enter your Gemini API key"
            placeholderTextColor="#9ca3af"
            secureTextEntry
          />
        </View>
        <View style={styles.apiButtonsRow}>
          <TouchableOpacity
            style={[styles.apiButton, styles.testButton]}
            onPress={handleTestApiKey}
            disabled={testingApiKey || !geminiApiKey.trim()}
          >
            {testingApiKey ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.apiButtonText}>Test</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.apiButton, styles.saveApiButton]}
            onPress={handleSaveApiKey}
            disabled={savingApiKey || !geminiApiKey.trim()}
          >
            {savingApiKey ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.apiButtonText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>
        <Text style={styles.helpText}>
          Get your free API key from{' '}
          <Text style={styles.link}>https://makersuite.google.com/app/apikey</Text>
        </Text>
      </View>

      {/* Notifications Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.optionCard}>
          <View style={styles.optionIconContainer}>
            <Text style={styles.optionIcon}>🔔</Text>
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Notifications</Text>
            <Text style={styles.optionDescription}>
              Receive updates about medicine availability
            </Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: '#d1d5db', true: '#86efac' }}
            thumbColor={notificationsEnabled ? '#10b981' : '#f3f4f6'}
          />
        </View>
      </View>

      {/* Terms and Conditions Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Legal</Text>
        <TouchableOpacity
          style={styles.optionCard}
          onPress={() => navigation.navigate('TermsAndConditions' as never)}
        >
          <View style={styles.optionIconContainer}>
            <Text style={styles.optionIcon}>📄</Text>
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Terms & Conditions</Text>
            <Text style={styles.optionDescription}>Read our terms and policies</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionCard}
          onPress={() => navigation.navigate('PrivacyPolicy' as never)}
        >
          <View style={styles.optionIconContainer}>
            <Text style={styles.optionIcon}>🔒</Text>
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Privacy Policy</Text>
            <Text style={styles.optionDescription}>How we handle your data</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutIcon}>🚪</Text>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Version 1.0.0</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    backgroundColor: '#10b981',
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#10b981',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#d1fae5',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  editButton: {
    color: '#10b981',
    fontSize: 16,
    fontWeight: '600',
  },
  editForm: {
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4b5563',
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1f2937',
  },
  editActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#10b981',
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  optionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  optionIcon: {
    fontSize: 24,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  chevron: {
    fontSize: 24,
    color: '#d1d5db',
    fontWeight: 'bold',
  },
  apiKeyInputContainer: {
    marginBottom: 12,
  },
  apiKeyInput: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1f2937',
  },
  apiButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  apiButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 48,
  },
  testButton: {
    backgroundColor: '#3b82f6',
  },
  apiButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  apiKeyContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  saveApiButton: {
    backgroundColor: '#10b981',
  },
  saveApiButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  helpText: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 18,
  },
  link: {
    color: '#10b981',
    textDecorationLine: 'underline',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 16,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ef4444',
    gap: 8,
  },
  logoutIcon: {
    fontSize: 20,
  },
  logoutButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  footerText: {
    fontSize: 12,
    color: '#9ca3af',
  },
});

export default ProfileScreen;
