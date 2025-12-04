// src/screens/SplashScreen.tsx
// Splash screen with logo animation

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { CommonActions } from '@react-navigation/native';

const SplashScreen = ({ navigation }: any) => {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      // Navigate based on auth status
      setTimeout(() => {
        if (user) {
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Main' }],
            })
          );
        } else {
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            })
          );
        }
      }, 1500); // Show splash for 1.5 seconds
    }
  }, [loading, user, navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.logo}>💊</Text>
        <Text style={styles.title}>Pharmacy Finder</Text>
        <Text style={styles.subtitle}>Find medicines near you</Text>
      </View>
      <ActivityIndicator size="large" color="#10b981" style={styles.loader} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 80,
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  loader: {
    marginTop: 20,
  },
});

export default SplashScreen;
