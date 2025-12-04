// src/screens/PrivacyPolicyScreen.tsx
// Privacy Policy screen

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PrivacyPolicyScreen = () => {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Privacy Policy</Text>
        <Text style={styles.lastUpdated}>Last updated: December 3, 2025</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Introduction</Text>
          <Text style={styles.paragraph}>
            Welcome to Pharmacy Finder ("we," "our," or "us"). We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Information We Collect</Text>
          <Text style={styles.subheading}>Personal Information</Text>
          <Text style={styles.paragraph}>
            We collect personal information that you provide to us, including:
          </Text>
          <Text style={styles.bulletPoint}>• Name and email address</Text>
          <Text style={styles.bulletPoint}>• Location data (with your permission)</Text>
          <Text style={styles.bulletPoint}>• Password (encrypted)</Text>
          <Text style={styles.bulletPoint}>• Chat messages with pharmacies</Text>
          <Text style={styles.bulletPoint}>• Medicine search history</Text>
          <Text style={styles.bulletPoint}>• Notification preferences</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. How We Use Your Information</Text>
          <Text style={styles.paragraph}>
            We use your information to:
          </Text>
          <Text style={styles.bulletPoint}>• Provide and maintain our service</Text>
          <Text style={styles.bulletPoint}>• Find nearby pharmacies based on your location</Text>
          <Text style={styles.bulletPoint}>• Facilitate communication between you and pharmacies</Text>
          <Text style={styles.bulletPoint}>• Send medicine availability notifications</Text>
          <Text style={styles.bulletPoint}>• Improve our application and user experience</Text>
          <Text style={styles.bulletPoint}>• Respond to your inquiries and support requests</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Location Data</Text>
          <Text style={styles.paragraph}>
            We collect your location data with your explicit consent to:
          </Text>
          <Text style={styles.bulletPoint}>• Show nearby pharmacies</Text>
          <Text style={styles.bulletPoint}>• Calculate distances to pharmacies</Text>
          <Text style={styles.bulletPoint}>• Provide directions via maps</Text>
          <Text style={styles.paragraph}>
            You can disable location access at any time through your device settings, though this may limit some app functionality.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Data Storage and Security</Text>
          <Text style={styles.paragraph}>
            We use Firebase and secure cloud services to store your data. We implement appropriate security measures including:
          </Text>
          <Text style={styles.bulletPoint}>• Encrypted data transmission (HTTPS)</Text>
          <Text style={styles.bulletPoint}>• Secure password hashing</Text>
          <Text style={styles.bulletPoint}>• Regular security updates</Text>
          <Text style={styles.bulletPoint}>• Access controls and authentication</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. Information Sharing</Text>
          <Text style={styles.paragraph}>
            We do not sell your personal information. We may share your information with:
          </Text>
          <Text style={styles.bulletPoint}>• Pharmacy owners (only when you initiate chat)</Text>
          <Text style={styles.bulletPoint}>• Service providers (Firebase, cloud hosting)</Text>
          <Text style={styles.bulletPoint}>• Legal authorities (if required by law)</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. Your Rights</Text>
          <Text style={styles.paragraph}>
            You have the right to:
          </Text>
          <Text style={styles.bulletPoint}>• Access your personal data</Text>
          <Text style={styles.bulletPoint}>• Update or correct your information</Text>
          <Text style={styles.bulletPoint}>• Delete your account and data</Text>
          <Text style={styles.bulletPoint}>• Opt-out of notifications</Text>
          <Text style={styles.bulletPoint}>• Withdraw location permission</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. Children's Privacy</Text>
          <Text style={styles.paragraph}>
            Our service is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>9. Changes to This Policy</Text>
          <Text style={styles.paragraph}>
            We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>10. Contact Us</Text>
          <Text style={styles.paragraph}>
            If you have questions about this Privacy Policy, please contact us at:
          </Text>
          <Text style={styles.contact}>Email: support@pharmacyfinder.com</Text>
          <Text style={styles.contact}>Address: [Your Business Address]</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  lastUpdated: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#10b981',
    marginBottom: 12,
  },
  subheading: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 8,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 24,
    color: '#4b5563',
    marginBottom: 12,
  },
  bulletPoint: {
    fontSize: 15,
    lineHeight: 24,
    color: '#4b5563',
    marginLeft: 8,
    marginBottom: 6,
  },
  contact: {
    fontSize: 15,
    lineHeight: 24,
    color: '#10b981',
    fontWeight: '600',
    marginBottom: 6,
  },
});

export default PrivacyPolicyScreen;
