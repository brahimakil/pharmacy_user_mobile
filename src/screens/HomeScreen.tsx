// src/screens/HomeScreen.tsx
// Home screen with medicine search

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  FlatList,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import { getAllPharmacies, getAllMedicines } from '../services/firestoreService';
import { isPharmacyOpen } from '../utils/workingHours';
import { calculateDistance } from '../utils/distance';

const HomeScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [allMedicines, setAllMedicines] = useState<any[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Load all medicines on mount for autocomplete
  useEffect(() => {
    const loadMedicines = async () => {
      try {
        const medicines = await getAllMedicines();
        setAllMedicines(medicines);
      } catch (error) {
        console.error('Failed to load medicines:', error);
      }
    };
    loadMedicines();
    loadRecentSearches();
  }, []);

  // Load recent searches from AsyncStorage
  const loadRecentSearches = async () => {
    try {
      const searches = await AsyncStorage.getItem('recentSearches');
      if (searches) {
        setRecentSearches(JSON.parse(searches));
      }
    } catch (error) {
      console.error('Failed to load recent searches:', error);
    }
  };

  // Save recent search
  const saveRecentSearch = async (query: string) => {
    try {
      const trimmedQuery = query.trim();
      if (!trimmedQuery) return;

      // Remove duplicates and add to front, limit to 5 recent searches
      const updated = [trimmedQuery, ...recentSearches.filter(s => s.toLowerCase() !== trimmedQuery.toLowerCase())].slice(0, 5);
      setRecentSearches(updated);
      await AsyncStorage.setItem('recentSearches', JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save recent search:', error);
    }
  };

  // Clear all recent searches
  const clearRecentSearches = async () => {
    try {
      setRecentSearches([]);
      await AsyncStorage.removeItem('recentSearches');
    } catch (error) {
      console.error('Failed to clear recent searches:', error);
    }
  };

  // Remove single recent search
  const removeRecentSearch = async (query: string) => {
    try {
      const updated = recentSearches.filter(s => s !== query);
      setRecentSearches(updated);
      await AsyncStorage.setItem('recentSearches', JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to remove recent search:', error);
    }
  };

  // Update suggestions when search query changes
  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      const filtered = allMedicines
        .filter((med) =>
          med.title.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5); // Show max 5 suggestions
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQuery, allMedicines]);

  const handleSearch = (query?: string) => {
    // Use the provided query, or fall back to searchQuery state, or default to empty string
    const searchText = (query !== undefined && query !== null) ? query : (searchQuery || '');
    
    // Validate that we have a non-empty string
    if (typeof searchText !== 'string' || searchText.trim().length === 0) {
      console.log('Search cancelled: empty or invalid query');
      return;
    }

    setShowSuggestions(false);
    // Save to recent searches
    saveRecentSearch(searchText.trim());
    // Navigate to SearchResults screen with the query
    // Use getParent() to navigate to the root navigator
    const parentNav = navigation.getParent();
    if (parentNav) {
      parentNav.navigate('SearchResults', { query: searchText.trim() });
    }
  };

  const handleSelectSuggestion = (medicineName: string) => {
    setSearchQuery(medicineName);
    setShowSuggestions(false);
    handleSearch(medicineName);
  };

  const handleScanClosest = async () => {
    if (!user?.location) {
      Alert.alert(
        'Location Required',
        'Please enable location services to find the closest pharmacy.'
      );
      return;
    }

    try {
      setScanning(true);
      const pharmacies = await getAllPharmacies();
      
      // Filter out inactive pharmacies
      const activePharmacies = pharmacies.filter(p => p.status === 'active');
      
      // Filter only open pharmacies
      const openPharmacies = activePharmacies.filter((pharmacy) =>
        isPharmacyOpen(pharmacy.workingHours)
      );

      if (openPharmacies.length === 0) {
        Alert.alert(
          'No Open Pharmacies',
          'Sorry, there are no open pharmacies at the moment.'
        );
        return;
      }

      // Calculate distances and find closest
      const pharmaciesWithDistance = openPharmacies.map((pharmacy) => ({
        ...pharmacy,
        distance: calculateDistance(
          user.location!.latitude,
          user.location!.longitude,
          pharmacy.location.latitude,
          pharmacy.location.longitude
        ),
      }));

      const closestPharmacy = pharmaciesWithDistance.reduce((prev, current) =>
        prev.distance < current.distance ? prev : current
      );

      // Navigate to Map tab with closest pharmacy pre-selected
      navigation.navigate('Map', {
        selectedPharmacyId: closestPharmacy.id,
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to find closest pharmacy');
    } finally {
      setScanning(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Hello, {user?.name || 'User'}! 👋</Text>
          <Text style={styles.subtitle}>What medicine are you looking for?</Text>
        </View>

        {/* Search Section */}
        <View style={styles.searchSection}>
          <View>
            <View style={styles.searchContainer}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search for medicines..."
                placeholderTextColor="#9ca3af"
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={() => handleSearch()}
                returnKeyType="search"
                autoCapitalize="none"
                autoCorrect={false}
                onFocus={() => searchQuery.length >= 2 && setShowSuggestions(true)}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    setSearchQuery('');
                    setShowSuggestions(false);
                  }}
                  style={styles.clearButton}
                >
                  <Text style={styles.clearIcon}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Autocomplete Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <View style={styles.suggestionsContainer}>
                <FlatList
                  data={suggestions}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.suggestionItem}
                      onPress={() => handleSelectSuggestion(item.title)}
                    >
                      <Text style={styles.suggestionIcon}>💊</Text>
                      <Text style={styles.suggestionText}>{item.title}</Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.searchButton,
              (!searchQuery || !searchQuery.trim()) && styles.searchButtonDisabled,
            ]}
            onPress={() => handleSearch()}
            disabled={!searchQuery || !searchQuery.trim()}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.searchButtonText}>Search</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.scanButton}
            onPress={handleScanClosest}
            disabled={scanning}
          >
            {scanning ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.scanIcon}>📍</Text>
                <Text style={styles.scanButtonText}>Scan for Closest Open Pharmacy</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Recent Searches */}
        {recentSearches.length > 0 && (
          <View style={styles.recentSection}>
            <View style={styles.recentHeader}>
              <Text style={styles.recentTitle}>Recent Searches</Text>
              <TouchableOpacity onPress={clearRecentSearches}>
                <Text style={styles.clearAllText}>Clear All</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.recentList}>
              {recentSearches.map((search, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.recentItem}
                  onPress={() => {
                    setSearchQuery(search);
                    handleSearch(search);
                  }}
                >
                  <Text style={styles.recentIcon}>🕐</Text>
                  <Text style={styles.recentText}>{search}</Text>
                  <TouchableOpacity
                    onPress={() => removeRecentSearch(search)}
                    style={styles.removeButton}
                  >
                    <Text style={styles.removeIcon}>✕</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Quick Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>💡 Quick Tips</Text>
          <View style={styles.tipCard}>
            <Text style={styles.tipIcon}>📍</Text>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Location-Based Search</Text>
              <Text style={styles.tipText}>
                We'll show you pharmacies near your current location
              </Text>
            </View>
          </View>

          <View style={styles.tipCard}>
            <Text style={styles.tipIcon}>⏰</Text>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Real-Time Availability</Text>
              <Text style={styles.tipText}>
                Check if medicines are in stock and pharmacies are open
              </Text>
            </View>
          </View>

          <View style={styles.tipCard}>
            <Text style={styles.tipIcon}>💬</Text>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Direct Chat</Text>
              <Text style={styles.tipText}>
                Contact pharmacies directly to reserve your medicine
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100, // Extra padding for tab bar
  },
  header: {
    marginBottom: 30,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  searchSection: {
    marginBottom: 30,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 4,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    color: '#1f2937',
  },
  clearButton: {
    padding: 4,
  },
  clearIcon: {
    fontSize: 18,
    color: '#9ca3af',
  },
  searchButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  searchButtonDisabled: {
    backgroundColor: '#d1d5db',
    shadowOpacity: 0,
    elevation: 0,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  scanButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  scanIcon: {
    fontSize: 20,
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  suggestionsContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginTop: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
    maxHeight: 280,
    overflow: 'hidden',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    backgroundColor: '#fff',
  },
  suggestionIcon: {
    fontSize: 22,
    marginRight: 14,
  },
  suggestionText: {
    fontSize: 16,
    color: '#1f2937',
    fontWeight: '500',
    flex: 1,
  },
  tipsSection: {
    marginBottom: 30,
  },
  tipsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  tipIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  tipText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  recentSection: {
    marginBottom: 30,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  recentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  clearAllText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
  },
  recentList: {
    gap: 8,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  recentIcon: {
    fontSize: 16,
    marginRight: 12,
  },
  recentText: {
    flex: 1,
    fontSize: 15,
    color: '#1f2937',
  },
  removeButton: {
    padding: 4,
  },
  removeIcon: {
    fontSize: 16,
    color: '#9ca3af',
  },
});

export default HomeScreen;
