// src/screens/MapScreen.tsx
// Map view with pharmacy locations using OpenStreetMap

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Animated,
  PanResponder,
} from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { getAllPharmacies } from '../services/firestoreService';
import { isPharmacyOpen } from '../utils/workingHours';
import { Pharmacy } from '../types';

const MapScreen = ({ route, navigation }: any) => {
  const { user } = useAuth();
  const mapRef = useRef<MapView>(null);
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPharmacy, setSelectedPharmacy] = useState<Pharmacy | null>(
    null
  );
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (_, gestureState) => {
        // Only capture gesture if starting from the handle area (top 60px of sheet)
        return Math.abs(gestureState.dy) > 2;
      },
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Activate on vertical swipe, ignore horizontal
        return Math.abs(gestureState.dy) > Math.abs(gestureState.dx);
      },
      onPanResponderGrant: () => {
        // Stop any ongoing animation when user starts swiping
        translateY.stopAnimation();
      },
      onPanResponderMove: (_, gestureState) => {
        // Only allow downward swipes
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy);
          // Fade out as user swipes down
          const opacityValue = Math.max(0, 1 - gestureState.dy / 200);
          opacity.setValue(opacityValue);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        // Dismiss if swiped down more than 100px or velocity is high
        if (gestureState.dy > 100 || gestureState.vy > 0.5) {
          // Fade out completely then dismiss
          opacity.setValue(0);
          setSelectedPharmacy(null);
          // Reset values after unmount
          setTimeout(() => {
            translateY.setValue(0);
            opacity.setValue(1);
          }, 100);
        } else {
          // Spring back to original position
          Animated.parallel([
            Animated.spring(translateY, {
              toValue: 0,
              tension: 40,
              friction: 8,
              useNativeDriver: true,
            }),
            Animated.spring(opacity, {
              toValue: 1,
              tension: 40,
              friction: 8,
              useNativeDriver: true,
            }),
          ]).start();
        }
      },
    })
  ).current;

  useEffect(() => {
    loadPharmacies();
  }, []);

  // Handle pre-selected pharmacy from route params (from scan feature)
  useFocusEffect(
    React.useCallback(() => {
      if (route?.params?.selectedPharmacyId && pharmacies.length > 0) {
        const pharmacy = pharmacies.find(
          (p) => p.id === route.params.selectedPharmacyId
        );
        if (pharmacy) {
          handleMarkerPress(pharmacy);
        }
        // Clear the param after using it
        navigation.setParams({ selectedPharmacyId: undefined });
      }
    }, [route?.params?.selectedPharmacyId, pharmacies])
  );

  const loadPharmacies = async () => {
    try {
      setLoading(true);
      const data = await getAllPharmacies();
      // Filter out inactive pharmacies
      const activePharmacies = data.filter(p => p.status === 'active');
      setPharmacies(activePharmacies);

      // Center map on user's location
      if (user?.location && mapRef.current) {
        mapRef.current.animateToRegion({
          latitude: user.location.latitude,
          longitude: user.location.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load pharmacies');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkerPress = (pharmacy: Pharmacy) => {
    setSelectedPharmacy(pharmacy);
    const index = pharmacies.findIndex((p) => p.id === pharmacy.id);
    setSelectedIndex(index);
    
    // Center map on selected pharmacy
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: pharmacy.location.latitude,
        longitude: pharmacy.location.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }, 500);
    }
  };

  const handleNextPharmacy = () => {
    if (pharmacies.length === 0) return;
    const nextIndex = (selectedIndex + 1) % pharmacies.length;
    const nextPharmacy = pharmacies[nextIndex];
    handleMarkerPress(nextPharmacy);
  };

  const handlePreviousPharmacy = () => {
    if (pharmacies.length === 0) return;
    const prevIndex = selectedIndex === 0 ? pharmacies.length - 1 : selectedIndex - 1;
    const prevPharmacy = pharmacies[prevIndex];
    handleMarkerPress(prevPharmacy);
  };

  const handleZoomIn = () => {
    if (mapRef.current) {
      mapRef.current.animateCamera({ zoom: 15 }, { duration: 300 });
    }
  };

  const handleZoomOut = () => {
    if (mapRef.current) {
      mapRef.current.animateCamera({ zoom: 10 }, { duration: 300 });
    }
  };

  const handleMyLocation = () => {
    if (user?.location && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: user.location.latitude,
        longitude: user.location.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      }, 500);
    }
  };

  const handleViewDetails = () => {
    if (selectedPharmacy) {
      const parentNav = navigation.getParent();
      if (parentNav) {
        parentNav.navigate('PharmacyDetails', {
          pharmacyId: selectedPharmacy.id,
          medicineId: null, // No specific medicine selected from map
        });
      }
    }
  };

  const initialRegion = user?.location
    ? {
        latitude: user.location.latitude,
        longitude: user.location.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      }
    : {
        latitude: 37.78825,
        longitude: -122.4324,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🗺️ Nearby Pharmacies</Text>
        <Text style={styles.headerSubtitle}>
          {pharmacies.length} pharmacies found
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#10b981" />
          <Text style={styles.loadingText}>Loading pharmacies...</Text>
        </View>
      ) : (
        <>
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={PROVIDER_DEFAULT}
            initialRegion={initialRegion}
            showsUserLocation={true}
            showsMyLocationButton={false}
            showsCompass={true}
            loadingEnabled={true}
            minZoomLevel={5}
            maxZoomLevel={20}
          >
            {/* User Location Marker */}
            {user?.location && (
              <Marker
                coordinate={{
                  latitude: user.location.latitude,
                  longitude: user.location.longitude,
                }}
                title="Your Location"
                description="You are here"
                pinColor="#3b82f6"
              />
            )}

            {/* Pharmacy Markers */}
            {pharmacies.map((pharmacy) => {
              const isOpen = isPharmacyOpen(pharmacy.workingHours);
              return (
                <Marker
                  key={pharmacy.id}
                  coordinate={{
                    latitude: pharmacy.location.latitude,
                    longitude: pharmacy.location.longitude,
                  }}
                  title={pharmacy.title}
                  description={pharmacy.location.address || 'Pharmacy'}
                  pinColor={isOpen ? '#10b981' : '#ef4444'}
                  onPress={() => handleMarkerPress(pharmacy)}
                />
              );
            })}
          </MapView>

          {/* Bottom Sheet for Selected Pharmacy */}
          {selectedPharmacy && (
            <Animated.View
              style={[
                styles.bottomSheet,
                {
                  transform: [{ translateY: translateY }],
                  opacity: opacity,
                },
              ]}
              {...panResponder.panHandlers}
            >
              <View style={styles.sheetHandleArea}>
                <View style={styles.sheetHandle} />
              </View>
              
              {/* Navigation Buttons */}
              <View style={styles.navigationButtons}>
                <TouchableOpacity
                  style={styles.navButton}
                  onPress={handlePreviousPharmacy}
                >
                  <Text style={styles.navButtonText}>← Previous</Text>
                </TouchableOpacity>
                <Text style={styles.navCounter}>
                  {selectedIndex + 1} / {pharmacies.length}
                </Text>
                <TouchableOpacity
                  style={styles.navButton}
                  onPress={handleNextPharmacy}
                >
                  <Text style={styles.navButtonText}>Next →</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.sheetContent}>
                <View style={styles.sheetHeader}>
                  <View style={styles.pharmacyInfo}>
                    <Text style={styles.pharmacyName}>
                      {selectedPharmacy.title}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        isPharmacyOpen(selectedPharmacy.workingHours)
                          ? styles.openBadge
                          : styles.closedBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          isPharmacyOpen(selectedPharmacy.workingHours)
                            ? styles.openText
                            : styles.closedText,
                        ]}
                      >
                        {isPharmacyOpen(selectedPharmacy.workingHours)
                          ? '🟢 Open'
                          : '🔴 Closed'}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setSelectedPharmacy(null)}
                  >
                    <Text style={styles.closeIcon}>✕</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.address}>
                  📍 {selectedPharmacy.location.address || 'Address not available'}
                </Text>

                <TouchableOpacity
                  style={styles.viewDetailsButton}
                  onPress={handleViewDetails}
                >
                  <Text style={styles.viewDetailsText}>View Details →</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}

          {/* Legend */}
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#10b981' }]} />
              <Text style={styles.legendText}>Open</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
              <Text style={styles.legendText}>Closed</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#3b82f6' }]} />
              <Text style={styles.legendText}>You</Text>
            </View>
          </View>

          {/* Zoom Controls */}
          <View style={styles.zoomControls}>
            <TouchableOpacity style={styles.zoomButton} onPress={handleZoomIn}>
              <Text style={styles.zoomButtonText}>+</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.zoomButton} onPress={handleZoomOut}>
              <Text style={styles.zoomButtonText}>−</Text>
            </TouchableOpacity>
          </View>

          {/* My Location Button */}
          <TouchableOpacity style={styles.myLocationButton} onPress={handleMyLocation}>
            <Text style={styles.myLocationIcon}>📍</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#fff',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
  map: {
    flex: 1,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    paddingBottom: 90, // Extra space for tab bar
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#d1d5db',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  sheetHandleArea: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  sheetContent: {
    padding: 20,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  pharmacyInfo: {
    flex: 1,
  },
  pharmacyName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  openBadge: {
    backgroundColor: '#d1fae5',
  },
  closedBadge: {
    backgroundColor: '#fee2e2',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  openText: {
    color: '#065f46',
  },
  closedText: {
    color: '#991b1b',
  },
  closeButton: {
    padding: 4,
  },
  closeIcon: {
    fontSize: 24,
    color: '#9ca3af',
  },
  address: {
    fontSize: 15,
    color: '#4b5563',
    marginBottom: 6,
  },
  phone: {
    fontSize: 15,
    color: '#4b5563',
    marginBottom: 16,
  },
  viewDetailsButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  viewDetailsText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  legend: {
    position: 'absolute',
    top: 140,
    right: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 13,
    color: '#4b5563',
    fontWeight: '500',
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  navButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  navButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10b981',
  },
  navCounter: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  zoomControls: {
    position: 'absolute',
    right: 16,
    bottom: 200,
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  zoomButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  zoomButtonText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#10b981',
  },
  myLocationButton: {
    position: 'absolute',
    right: 16,
    bottom: 300,
    width: 44,
    height: 44,
    backgroundColor: '#fff',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  myLocationIcon: {
    fontSize: 20,
  },
});

export default MapScreen;
