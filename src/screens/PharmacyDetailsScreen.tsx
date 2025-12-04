// src/screens/PharmacyDetailsScreen.tsx
// Pharmacy details with medicine info and chat option

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  Image,
  Linking,
  Platform,
} from 'react-native';
import { getPharmacyById, getMedicineById, getPharmacyMedicines } from '../services/firestoreService';
import { subscribeMedicineNotification, getUserMedicineNotification, unsubscribeMedicineNotification } from '../services/notificationService';
import { getOrCreateConversation } from '../services/pharmacyChatService';
import { useAuth } from '../context/AuthContext';
import { isPharmacyOpen } from '../utils/workingHours';
import { Pharmacy, Medicine, PharmacyMedicine } from '../types';

const PharmacyDetailsScreen = ({ route, navigation }: any) => {
  const { pharmacyId, medicineId } = route.params;
  const { user } = useAuth();
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null);
  const [medicine, setMedicine] = useState<Medicine | null>(null);
  const [pharmacyMedicines, setPharmacyMedicines] = useState<Array<{ pharmacyMedicine: PharmacyMedicine; medicine: Medicine }>>([]);
  const [filteredMedicines, setFilteredMedicines] = useState<Array<{ pharmacyMedicine: PharmacyMedicine; medicine: Medicine }>>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriptionId, setSubscriptionId] = useState<string | null>(null);
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    loadDetails();
  }, []);

  const loadDetails = async () => {
    try {
      setLoading(true);
      
      console.log('Loading pharmacy details for ID:', pharmacyId);
      
      // Always load pharmacy data
      const pharmacyData = await getPharmacyById(pharmacyId);
      if (pharmacyData) {
        console.log('Pharmacy loaded:', pharmacyData.title);
        setPharmacy(pharmacyData);
        setIsOpen(isPharmacyOpen(pharmacyData.workingHours));
      }
      
      // Only load medicine data if medicineId is provided
      if (medicineId) {
        console.log('Loading specific medicine:', medicineId);
        const medicineData = await getMedicineById(medicineId);
        if (medicineData) {
          console.log('Medicine loaded:', medicineData.title);
          setMedicine(medicineData);
        }
      }

      // Load all medicines available at this pharmacy
      console.log('Loading pharmacy medicines...');
      const medicines = await getPharmacyMedicines(pharmacyId);
      console.log('Loaded medicines count:', medicines.length);
      console.log('Medicines data:', medicines);
      setPharmacyMedicines(medicines);
      setFilteredMedicines(medicines);

      // Check if user is already subscribed to this medicine notification
      if (medicineId && medicine && user) {
        const existing = await getUserMedicineNotification(
          user.userId,
          pharmacyId,
          medicine.title
        );
        if (existing) {
          setIsSubscribed(true);
          setSubscriptionId(existing.id || null);
        }
      }
    } catch (error: any) {
      console.error('Error loading pharmacy details:', error);
      Alert.alert('Error', error.message || 'Failed to load pharmacy details');
    } finally {
      setLoading(false);
    }
  };

  const handleStartChat = async () => {
    if (!user || !pharmacy) {
      Alert.alert('Error', 'Please log in to start a chat');
      return;
    }

    if (!pharmacy.ownerId) {
      Alert.alert('Error', 'Pharmacy owner information not available');
      return;
    }

    try {
      setLoading(true);
      
      // Get or create conversation with pharmacy owner
      const conversation = await getOrCreateConversation(
        user.userId,
        pharmacy.ownerId,
        pharmacyId
      );
      
      setLoading(false);

      // Navigate to chat screen
      navigation.navigate('Chat', {
        conversationId: conversation.id,
        pharmacyId: pharmacyId,
        pharmacyName: pharmacy.title,
        pharmacyOwnerId: pharmacy.ownerId,
      });
    } catch (error: any) {
      setLoading(false);
      console.error('Error starting chat:', error);
      Alert.alert('Error', error.message || 'Failed to start chat. Please try again.');
    }
  };

  const handleNotifyMe = async () => {
    if (!user || !medicine || !pharmacy) return;

    try {
      setSubscribing(true);

      if (isSubscribed && subscriptionId) {
        // Unsubscribe
        await unsubscribeMedicineNotification(subscriptionId);
        setIsSubscribed(false);
        setSubscriptionId(null);
        Alert.alert(
          'Unsubscribed',
          `You will no longer receive notifications when "${medicine.title}" becomes available.`
        );
      } else {
        // Subscribe
        await subscribeMedicineNotification(
          user.userId,
          pharmacy.id!,
          pharmacy.title,
          medicine.title
        );
        setIsSubscribed(true);
        Alert.alert(
          'Subscribed!',
          `You'll be notified when "${medicine.title}" becomes available at ${pharmacy.title}.`
        );
        // Reload to get subscription ID
        loadDetails();
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to manage notification');
    } finally {
      setSubscribing(false);
    }
  };

  const handleOpenMaps = () => {
    if (!pharmacy?.location) {
      Alert.alert('Error', 'Pharmacy location not available');
      return;
    }

    const { latitude, longitude } = pharmacy.location;
    const label = encodeURIComponent(pharmacy.title);
    
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${latitude},${longitude}`,
      android: `geo:0,0?q=${latitude},${longitude}(${label})`,
    });

    const browserUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

    if (url) {
      Linking.canOpenURL(url).then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          // Fallback to Google Maps in browser
          Linking.openURL(browserUrl);
        }
      }).catch(() => {
        Alert.alert('Error', 'Could not open maps application');
      });
    }
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text.trim() === '') {
      setFilteredMedicines(pharmacyMedicines);
    } else {
      const filtered = pharmacyMedicines.filter((item) =>
        item.medicine.title.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredMedicines(filtered);
    }
  };

  const getDayName = (dayNumber: number): string => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[dayNumber] || '';
  };

  const getDayFromString = (dayString: string): string => {
    // If it's already a string day name, return it
    if (typeof dayString === 'string') {
      return dayString;
    }
    // If it's a number, convert it
    return getDayName(Number(dayString));
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10b981" />
        <Text style={styles.loadingText}>Loading pharmacy details...</Text>
      </View>
    );
  }

  if (!pharmacy) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorTitle}>Not Found</Text>
        <Text style={styles.errorText}>Pharmacy details not available</Text>
        <TouchableOpacity
          style={styles.errorBackButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.errorBackButtonText}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero Section with Pharmacy Info */}
        <View style={styles.heroCard}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          
          <View style={styles.pharmacyHeader}>
            <Text style={styles.pharmacyName}>{pharmacy.title}</Text>
            <View
              style={[
                styles.statusBadge,
                isOpen ? styles.openBadge : styles.closedBadge,
              ]}
            >
              <View style={isOpen ? styles.openDot : styles.closedDot} />
              <Text
                style={[
                  styles.statusText,
                  isOpen ? styles.openText : styles.closedText,
                ]}
              >
                {isOpen ? 'Open Now' : 'Closed'}
              </Text>
            </View>
          </View>

          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <View style={styles.iconCircle}>
                <Text style={styles.infoIcon}>📍</Text>
              </View>
              <Text style={styles.infoText}>
                {pharmacy.location.address || 'Address not available'}
              </Text>
            </View>

            {pharmacy.description && (
              <View style={styles.infoRow}>
                <View style={styles.iconCircle}>
                  <Text style={styles.infoIcon}>ℹ️</Text>
                </View>
                <Text style={styles.infoText}>{pharmacy.description}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Medicine Info Card - Only show if medicine is selected */}
        {medicine && (
          <View style={styles.highlightCard}>
            <Text style={styles.highlightLabel}>🎯 Searched Medicine</Text>
            <Text style={styles.highlightMedicineName}>{medicine.title}</Text>
            {medicine.description && (
              <Text style={styles.highlightDescription}>
                {medicine.description}
              </Text>
            )}
            
            {/* Check if medicine is available at this pharmacy */}
            {(() => {
              const pharmacyMedicine = pharmacyMedicines.find(
                (item) => item.medicine.id === medicine.id
              );
              
              // Show notify button if medicine doesn't exist OR exists but is unavailable
              const showNotifyButton = !pharmacyMedicine || pharmacyMedicine.pharmacyMedicine.status === 'unavailable';
              
              if (showNotifyButton) {
                return (
                  <View style={styles.notAvailableContainer}>
                    <View style={styles.notAvailableBadge}>
                      <Text style={styles.notAvailableIcon}>⚠️</Text>
                      <Text style={styles.notAvailableText}>
                        {!pharmacyMedicine ? 'Not in inventory' : 'Out of stock'}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.notifyButton,
                        isSubscribed && styles.notifyButtonActive,
                        subscribing && styles.notifyButtonDisabled,
                      ]}
                      onPress={handleNotifyMe}
                      disabled={subscribing}
                    >
                      {subscribing ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <>
                          <Text style={styles.notifyButtonIcon}>
                            {isSubscribed ? '🔔' : '🔕'}
                          </Text>
                          <Text style={styles.notifyButtonText}>
                            {isSubscribed ? 'Notifications On' : 'Notify When Available'}
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                );
              }
              return null;
            })()}
          </View>
        )}

        {/* Working Hours Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>⏰</Text>
            <Text style={styles.cardTitle}>Working Hours</Text>
          </View>
          <View style={styles.hoursGrid}>
            {pharmacy.workingHours && pharmacy.workingHours.length > 0 ? (
              pharmacy.workingHours.map((dayHours: any) => {
                const dayName = getDayFromString(dayHours.day);
                const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' });
                const isToday = dayName === currentDay;
                return (
                  <View
                    key={dayHours.day}
                    style={[
                      styles.dayCard,
                      isToday && styles.todayCard,
                    ]}
                  >
                    <Text style={[styles.dayName, isToday && styles.todayText]}>
                      {dayName}
                    </Text>
                    <Text style={[styles.dayTime, isToday && styles.todayText]}>
                      {dayHours.openTime} - {dayHours.closeTime}
                    </Text>
                  </View>
                );
              })
            ) : (
              <Text style={styles.noHoursText}>Hours not available</Text>
            )}
          </View>
        </View>

        {/* Available Medicines Section */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>💊</Text>
            <Text style={styles.cardTitle}>
              {pharmacyMedicines.length > 0 ? 'Available Medicines' : 'Medicines'}
            </Text>
            {pharmacyMedicines.length > 0 && (
              <Text style={styles.medicineCount}>
                ({filteredMedicines.length})
              </Text>
            )}
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search medicines..."
              placeholderTextColor="#9ca3af"
              value={searchQuery}
              onChangeText={handleSearch}
            />
            {searchQuery !== '' && (
              <TouchableOpacity
                onPress={() => handleSearch('')}
                style={styles.clearButton}
              >
                <Text style={styles.clearIcon}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Medicines List */}
          {filteredMedicines.length > 0 ? (
            <View style={styles.medicinesList}>
              {filteredMedicines.map((item) => {
                const isAvailable = item.pharmacyMedicine.status === 'available';
                return (
                  <View 
                    key={item.medicine.id} 
                    style={[
                      styles.medicineCard,
                      !isAvailable && styles.medicineCardUnavailable,
                    ]}
                  >
                    {/* Medicine Images */}
                    <View style={styles.medicineImages}>
                      {item.medicine.frontImageUrl && (
                        <Image
                          source={{ uri: item.medicine.frontImageUrl }}
                          style={styles.medicineImage}
                          resizeMode="cover"
                        />
                      )}
                      {item.medicine.backImageUrl && (
                        <Image
                          source={{ uri: item.medicine.backImageUrl }}
                          style={styles.medicineImage}
                          resizeMode="cover"
                        />
                      )}
                    </View>

                    {/* Medicine Info */}
                    <View style={styles.medicineContent}>
                      <View style={styles.medicineHeader}>
                        <Text style={styles.medicineCardName}>
                          {item.medicine.title}
                        </Text>
                        <View
                          style={[
                            styles.statusBadgeSmall,
                            isAvailable ? styles.availableBadgeSmall : styles.unavailableBadgeSmall,
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusBadgeText,
                              isAvailable ? styles.availableText : styles.unavailableText,
                            ]}
                          >
                            {isAvailable ? '✓ Available' : '✕ Out of Stock'}
                          </Text>
                        </View>
                      </View>

                      {item.medicine.description && (
                        <Text style={styles.medicineCardDescription} numberOfLines={3}>
                          {item.medicine.description}
                        </Text>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyText}>
                {searchQuery
                  ? 'No medicines found matching your search'
                  : 'No medicines available at this pharmacy'}
              </Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.chatButton}
            onPress={handleStartChat}
          >
            <Text style={styles.chatIcon}>💬</Text>
            <Text style={styles.chatButtonText}>Start Chat with Pharmacy</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mapsButton}
            onPress={handleOpenMaps}
          >
            <Text style={styles.mapsIcon}>🗺️</Text>
            <Text style={styles.mapsButtonText}>View on Google Maps</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 40,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  errorBackButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  errorBackButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10,
  },
  backIcon: {
    fontSize: 24,
    color: '#10b981',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  heroCard: {
    backgroundColor: '#ffffff',
    paddingTop: 100,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    marginBottom: 16,
  },
  pharmacyHeader: {
    marginBottom: 20,
  },
  pharmacyName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  openBadge: {
    backgroundColor: '#d1fae5',
  },
  closedBadge: {
    backgroundColor: '#fee2e2',
  },
  openDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
  },
  closedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ef4444',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  openText: {
    color: '#065f46',
  },
  closedText: {
    color: '#991b1b',
  },
  infoSection: {
    gap: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoIcon: {
    fontSize: 18,
  },
  infoText: {
    flex: 1,
    fontSize: 15,
    color: '#4b5563',
    lineHeight: 22,
    marginTop: 6,
  },
  highlightCard: {
    backgroundColor: '#eff6ff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  highlightLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3b82f6',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  highlightMedicineName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 8,
  },
  highlightDescription: {
    fontSize: 14,
    color: '#60a5fa',
    lineHeight: 20,
  },
  notAvailableContainer: {
    marginTop: 16,
    gap: 12,
  },
  notAvailableBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fca5a5',
    gap: 8,
  },
  notAvailableIcon: {
    fontSize: 16,
  },
  notAvailableText: {
    fontSize: 14,
    color: '#dc2626',
    fontWeight: '600',
  },
  notifyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3b82f6',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
  },
  notifyButtonActive: {
    backgroundColor: '#10b981',
  },
  notifyButtonDisabled: {
    opacity: 0.6,
  },
  notifyButtonIcon: {
    fontSize: 18,
  },
  notifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  cardIcon: {
    fontSize: 24,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    flex: 1,
  },
  medicineCount: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  hoursGrid: {
    gap: 10,
  },
  dayCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  todayCard: {
    backgroundColor: '#d1fae5',
    borderWidth: 1,
    borderColor: '#10b981',
  },
  dayName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
  },
  todayText: {
    color: '#065f46',
  },
  dayTime: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  noHoursText: {
    fontSize: 15,
    color: '#9ca3af',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    gap: 10,
  },
  searchIcon: {
    fontSize: 18,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1f2937',
  },
  clearButton: {
    padding: 4,
  },
  clearIcon: {
    fontSize: 16,
    color: '#9ca3af',
  },
  medicinesList: {
    gap: 16,
  },
  medicineCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  medicineCardUnavailable: {
    opacity: 0.7,
    borderColor: '#fca5a5',
    backgroundColor: '#fef2f2',
  },
  medicineImages: {
    flexDirection: 'row',
    backgroundColor: '#f9fafb',
    padding: 12,
    gap: 8,
  },
  medicineImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
  },
  medicineContent: {
    padding: 16,
  },
  medicineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 12,
  },
  medicineCardName: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#1f2937',
    lineHeight: 24,
  },
  medicineCardDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  statusBadgeSmall: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  availableBadgeSmall: {
    backgroundColor: '#d1fae5',
  },
  unavailableBadgeSmall: {
    backgroundColor: '#fee2e2',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  availableText: {
    color: '#065f46',
  },
  unavailableText: {
    color: '#991b1b',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 15,
    color: '#9ca3af',
    textAlign: 'center',
  },
  actionsContainer: {
    paddingHorizontal: 16,
    marginTop: 8,
    gap: 12,
  },
  chatButton: {
    backgroundColor: '#10b981',
    borderRadius: 16,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  chatIcon: {
    fontSize: 20,
  },
  chatButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  mapsButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 16,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  mapsIcon: {
    fontSize: 20,
  },
  mapsButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default PharmacyDetailsScreen;
