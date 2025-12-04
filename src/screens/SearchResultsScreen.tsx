// src/screens/SearchResultsScreen.tsx
// Display search results for medicines

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { searchPharmaciesByMedicine } from '../services/firestoreService';
import { calculateDistance } from '../utils/distance';
import { isPharmacyOpen } from '../utils/workingHours';
import { Pharmacy, PharmacyMedicine } from '../types';

interface SearchResult {
  pharmacy: Pharmacy;
  medicine: PharmacyMedicine;
  distance: number;
  isOpen: boolean;
}

const SearchResultsScreen = ({ route, navigation }: any) => {
  const { query } = route.params;
  const { user } = useAuth();
  const [results, setResults] = useState<SearchResult[]>([]);
  const [filteredResults, setFilteredResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [stockFilter, setStockFilter] = useState<'all' | 'available' | 'unavailable'>('all');

  useEffect(() => {
    performSearch();
  }, [query]);

  useEffect(() => {
    if (stockFilter === 'all') {
      setFilteredResults(results);
    } else if (stockFilter === 'available') {
      setFilteredResults(results.filter(item => 
        item.medicine.status === 'available' && item.pharmacy.status === 'active'
      ));
    } else {
      setFilteredResults(results.filter(item => 
        item.medicine.status === 'unavailable' && item.pharmacy.status === 'active'
      ));
    }
  }, [stockFilter, results]);

  const performSearch = async () => {
    try {
      setLoading(true);
      const data = await searchPharmaciesByMedicine(query);

      // Calculate distance and check if pharmacy is open
      const enrichedResults = data
        .map((item) => {
          const distance = user?.location
            ? calculateDistance(
                user.location.latitude,
                user.location.longitude,
                item.pharmacy.location.latitude,
                item.pharmacy.location.longitude
              )
            : 0;

          const isOpen = isPharmacyOpen(item.pharmacy.workingHours);

          return {
            pharmacy: item.pharmacy,
            medicine: item.medicine,
            distance,
            isOpen,
          };
        })
        .sort((a, b) => a.distance - b.distance); // Sort by distance

      setResults(enrichedResults);
      setFilteredResults(enrichedResults);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to search medicines');
    } finally {
      setLoading(false);
    }
  };

  const renderPharmacyCard = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        navigation.navigate('PharmacyDetails', {
          pharmacyId: item.pharmacy.id,
          medicineId: item.medicine.medicineId,
        })
      }
    >
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.pharmacyInfo}>
          <Text style={styles.pharmacyName}>{item.pharmacy.title}</Text>
          <View style={styles.badges}>
            <View
              style={[
                styles.statusBadge,
                item.isOpen ? styles.openBadge : styles.closedBadge,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  item.isOpen ? styles.openText : styles.closedText,
                ]}
              >
                {item.isOpen ? '🟢 Open' : '🔴 Closed'}
              </Text>
            </View>
            <View
              style={[
                styles.stockBadge,
                item.medicine.status === 'available'
                  ? styles.availableBadge
                  : styles.outOfStockBadge,
              ]}
            >
              <Text
                style={[
                  styles.stockText,
                  item.medicine.status === 'available'
                    ? styles.availableText
                    : styles.outOfStockText,
                ]}
              >
                {item.medicine.status === 'available' ? '✓ Available' : '✕ Out of Stock'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Details */}
      <View style={styles.cardBody}>
        <Text style={styles.address}>
          📍 {item.pharmacy.location.address || 'Address not available'}
        </Text>
        <View style={styles.distanceRow}>
          <Text style={styles.distance}>
            📏 {item.distance.toFixed(1)} km away
          </Text>
        </View>
      </View>

      {/* Action */}
      <View style={styles.cardFooter}>
        <Text style={styles.viewButtonText}>View Details →</Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>🔍</Text>
      <Text style={styles.emptyTitle}>No Results Found</Text>
      <Text style={styles.emptyText}>
        We couldn't find "{query}" in nearby pharmacies.
      </Text>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>← Try Another Search</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBackButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Search Results</Text>
          <Text style={styles.headerSubtitle}>
            for "{query}" ({filteredResults.length} found)
          </Text>
        </View>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, stockFilter === 'all' && styles.filterButtonActive]}
          onPress={() => setStockFilter('all')}
        >
          <Text style={[styles.filterButtonText, stockFilter === 'all' && styles.filterButtonTextActive]}>
            All ({results.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, stockFilter === 'available' && styles.filterButtonActive]}
          onPress={() => setStockFilter('available')}
        >
          <Text style={[styles.filterButtonText, stockFilter === 'available' && styles.filterButtonTextActive]}>
            ✓ Available ({results.filter(r => r.medicine.status === 'available').length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, stockFilter === 'unavailable' && styles.filterButtonActive]}
          onPress={() => setStockFilter('unavailable')}
        >
          <Text style={[styles.filterButtonText, stockFilter === 'unavailable' && styles.filterButtonTextActive]}>
            ✕ Out of Stock ({results.filter(r => r.medicine.status === 'unavailable').length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Results List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#10b981" />
          <Text style={styles.loadingText}>Searching nearby pharmacies...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredResults}
          renderItem={renderPharmacyCard}
          keyExtractor={(item) => item.pharmacy.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmptyState}
          showsVerticalScrollIndicator={false}
        />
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerBackButton: {
    padding: 8,
    marginRight: 8,
  },
  backIcon: {
    fontSize: 24,
    color: '#10b981',
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#10b981',
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  filterButtonTextActive: {
    color: '#fff',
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
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  cardHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  pharmacyInfo: {
    flex: 1,
  },
  pharmacyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
  },
  statusBadge: {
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
  stockBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  availableBadge: {
    backgroundColor: '#dbeafe',
  },
  outOfStockBadge: {
    backgroundColor: '#fef3c7',
  },
  stockText: {
    fontSize: 12,
    fontWeight: '600',
  },
  availableText: {
    color: '#1e40af',
  },
  outOfStockText: {
    color: '#92400e',
  },
  cardBody: {
    padding: 16,
  },
  address: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 6,
  },
  phone: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 6,
  },
  distanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  distance: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '500',
  },
  stock: {
    fontSize: 13,
    color: '#6b7280',
  },
  price: {
    fontSize: 15,
    color: '#059669',
    fontWeight: '600',
  },
  cardFooter: {
    padding: 16,
    backgroundColor: '#f9fafb',
  },
  viewButton: {
    alignItems: 'center',
  },
  viewButtonText: {
    color: '#10b981',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SearchResultsScreen;
