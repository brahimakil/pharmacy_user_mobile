// src/services/firestoreService.ts
// Firebase Firestore service for querying pharmacies and medicines

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  Firestore,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';
import { FIREBASE_CONFIG, COLLECTIONS } from '../constants/config';
import { Pharmacy, Medicine, PharmacyMedicine } from '../types';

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

/**
 * Search for pharmacies that have a specific medicine
 * @param medicineTitle The medicine name to search for (case-insensitive)
 * @returns Array of pharmacy objects with medicine availability
 */
export const searchPharmaciesByMedicine = async (
  medicineTitle: string
): Promise<
  Array<{
    pharmacy: Pharmacy;
    medicine: PharmacyMedicine;
  }>
> => {
  try {
    console.log('searchPharmaciesByMedicine called with:', medicineTitle);
    
    // Get all medicines and filter client-side for case-insensitive search
    const medicinesRef = collection(db, COLLECTIONS.MEDICINES);
    const medicineSnapshot = await getDocs(medicinesRef);
    
    console.log('Total medicines in database:', medicineSnapshot.size);

    // Filter medicines by title (case-insensitive)
    const matchingMedicines = medicineSnapshot.docs.filter((doc) => {
      const medicine = doc.data();
      const titleMatch = medicine.title.toLowerCase().includes(medicineTitle.toLowerCase());
      if (titleMatch) {
        console.log('Found matching medicine:', medicine.title);
      }
      return titleMatch;
    });

    console.log('Matching medicines count:', matchingMedicines.length);

    if (matchingMedicines.length === 0) {
      console.log('No medicines found matching:', medicineTitle);
      return [];
    }

    const medicineIds = matchingMedicines.map((doc) => doc.id);
    console.log('Medicine IDs to search:', medicineIds);

    // Find all pharmacy_medicines entries for these medicine IDs
    const results: Array<{ pharmacy: Pharmacy; medicine: PharmacyMedicine }> =
      [];

    for (const medicineId of medicineIds) {
      console.log('Searching pharmacy-medicines for medicineId:', medicineId);
      
      const pharmacyMedicinesRef = collection(
        db,
        COLLECTIONS.PHARMACY_MEDICINES
      );
      const pharmacyMedicineQuery = query(
        pharmacyMedicinesRef,
        where('medicineId', '==', medicineId)
      );
      const pharmacyMedicineSnapshot = await getDocs(pharmacyMedicineQuery);

      console.log('Found pharmacy-medicines:', pharmacyMedicineSnapshot.size);

      for (const pmDoc of pharmacyMedicineSnapshot.docs) {
        const pharmacyMedicineData = pmDoc.data() as PharmacyMedicine;
        console.log('Processing pharmacy-medicine:', pmDoc.id, 'for pharmacy:', pharmacyMedicineData.pharmacyId);

        // Fetch pharmacy details
        const pharmacyDoc = await getDoc(
          doc(db, COLLECTIONS.PHARMACIES, pharmacyMedicineData.pharmacyId)
        );

        if (pharmacyDoc.exists()) {
          const pharmacyData = {
            id: pharmacyDoc.id,
            ...pharmacyDoc.data(),
          } as Pharmacy;

          // Skip inactive pharmacies
          if (pharmacyData.status === 'inactive') {
            console.log('Skipping inactive pharmacy:', pharmacyData.title);
            continue;
          }

          console.log('Found pharmacy:', pharmacyData.title);

          results.push({
            pharmacy: pharmacyData,
            medicine: {
              ...pharmacyMedicineData,
              id: pmDoc.id,
            },
          });
        }
      }
    }

    console.log('Total results:', results.length);
    return results;
  } catch (error) {
    console.error('Error searching pharmacies by medicine:', error);
    throw new Error('Failed to search pharmacies');
  }
};

/**
 * Get all pharmacies (for map view)
 * @returns Array of all pharmacies
 */
export const getAllPharmacies = async (): Promise<Pharmacy[]> => {
  try {
    const pharmaciesRef = collection(db, COLLECTIONS.PHARMACIES);
    const pharmaciesQuery = query(
      pharmaciesRef,
      where('status', '==', 'active')
    );
    const snapshot = await getDocs(pharmaciesQuery);

    return snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        } as Pharmacy)
    );
  } catch (error) {
    console.error('Error fetching pharmacies:', error);
    throw new Error('Failed to fetch pharmacies');
  }
};

/**
 * Get all medicines
 * @returns Array of all medicines
 */
export const getAllMedicines = async (): Promise<Medicine[]> => {
  try {
    const medicinesRef = collection(db, COLLECTIONS.MEDICINES);
    const snapshot = await getDocs(medicinesRef);

    return snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        } as Medicine)
    );
  } catch (error) {
    console.error('Error fetching medicines:', error);
    throw new Error('Failed to fetch medicines');
  }
};

/**
 * Get a single pharmacy by ID
 * @param pharmacyId Pharmacy document ID
 * @returns Pharmacy object or null
 */
export const getPharmacyById = async (
  pharmacyId: string
): Promise<Pharmacy | null> => {
  try {
    const pharmacyDoc = await getDoc(
      doc(db, COLLECTIONS.PHARMACIES, pharmacyId)
    );

    if (pharmacyDoc.exists()) {
      return {
        id: pharmacyDoc.id,
        ...pharmacyDoc.data(),
      } as Pharmacy;
    }

    return null;
  } catch (error) {
    console.error('Error fetching pharmacy:', error);
    throw new Error('Failed to fetch pharmacy details');
  }
};

/**
 * Get medicine details by ID
 * @param medicineId Medicine document ID
 * @returns Medicine object or null
 */
export const getMedicineById = async (
  medicineId: string
): Promise<Medicine | null> => {
  try {
    const medicineDoc = await getDoc(doc(db, COLLECTIONS.MEDICINES, medicineId));

    if (medicineDoc.exists()) {
      return {
        id: medicineDoc.id,
        ...medicineDoc.data(),
      } as Medicine;
    }

    return null;
  } catch (error) {
    console.error('Error fetching medicine:', error);
    throw new Error('Failed to fetch medicine details');
  }
};

/**
 * Get all medicines available at a specific pharmacy
 * @param pharmacyId Pharmacy document ID
 * @returns Array of pharmacy_medicines with medicine details
 */
export const getPharmacyMedicines = async (
  pharmacyId: string
): Promise<Array<{ pharmacyMedicine: PharmacyMedicine; medicine: Medicine }>> => {
  try {
    console.log('getPharmacyMedicines called with pharmacyId:', pharmacyId);
    console.log('Using collection:', COLLECTIONS.PHARMACY_MEDICINES);
    
    const pharmacyMedicinesRef = collection(db, COLLECTIONS.PHARMACY_MEDICINES);
    console.log('Collection reference created');
    
    const pharmacyMedicineQuery = query(
      pharmacyMedicinesRef,
      where('pharmacyId', '==', pharmacyId)
    );
    console.log('Query created with where clause');
    
    const snapshot = await getDocs(pharmacyMedicineQuery);
    console.log('Query executed, snapshot size:', snapshot.size);
    console.log('Snapshot empty?', snapshot.empty);
    console.log('Number of docs:', snapshot.docs.length);

    const results: Array<{
      pharmacyMedicine: PharmacyMedicine;
      medicine: Medicine;
    }> = [];

    for (const pmDoc of snapshot.docs) {
      console.log('Processing pharmacy_medicine doc:', pmDoc.id, pmDoc.data());
      
      const pharmacyMedicineData = {
        id: pmDoc.id,
        ...pmDoc.data(),
      } as PharmacyMedicine;

      console.log('Fetching medicine with ID:', pharmacyMedicineData.medicineId);

      // Fetch medicine details
      const medicine = await getMedicineById(pharmacyMedicineData.medicineId);

      if (medicine) {
        console.log('Medicine found:', medicine.title);
        results.push({
          pharmacyMedicine: pharmacyMedicineData,
          medicine,
        });
      } else {
        console.log('Medicine not found for ID:', pharmacyMedicineData.medicineId);
      }
    }

    console.log('Final results count:', results.length);
    return results;
  } catch (error) {
    console.error('Error fetching pharmacy medicines:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    throw new Error('Failed to fetch pharmacy medicines');
  }
};

export default {
  searchPharmaciesByMedicine,
  getAllPharmacies,
  getPharmacyById,
  getMedicineById,
  getPharmacyMedicines,
};
