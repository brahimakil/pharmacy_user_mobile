// src/screens/TermsAndConditionsScreen.tsx
// Terms and Conditions screen

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const TermsAndConditionsScreen = () => {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Terms and Conditions</Text>
        <Text style={styles.lastUpdated}>Last updated: December 3, 2025</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
          <Text style={styles.paragraph}>
            By accessing and using the Pharmacy Finder mobile application ("the App"), you accept and agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use the App.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Description of Service</Text>
          <Text style={styles.paragraph}>
            Pharmacy Finder is a mobile application that helps users:
          </Text>
          <Text style={styles.bulletPoint}>• Find nearby pharmacies based on location</Text>
          <Text style={styles.bulletPoint}>• Search for medicine availability</Text>
          <Text style={styles.bulletPoint}>• Communicate with pharmacy owners via chat</Text>
          <Text style={styles.bulletPoint}>• Receive notifications about medicine availability</Text>
          <Text style={styles.bulletPoint}>• View pharmacy information and working hours</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. User Accounts</Text>
          <Text style={styles.paragraph}>
            To use certain features, you must create an account. You agree to:
          </Text>
          <Text style={styles.bulletPoint}>• Provide accurate and complete information</Text>
          <Text style={styles.bulletPoint}>• Maintain the security of your password</Text>
          <Text style={styles.bulletPoint}>• Be responsible for all activities under your account</Text>
          <Text style={styles.bulletPoint}>• Notify us immediately of unauthorized access</Text>
          <Text style={styles.paragraph}>
            We reserve the right to suspend or terminate accounts that violate these terms.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. User Conduct</Text>
          <Text style={styles.paragraph}>
            You agree NOT to:
          </Text>
          <Text style={styles.bulletPoint}>• Use the App for any illegal purposes</Text>
          <Text style={styles.bulletPoint}>• Harass, abuse, or harm pharmacy owners or other users</Text>
          <Text style={styles.bulletPoint}>• Send spam or unsolicited messages</Text>
          <Text style={styles.bulletPoint}>• Attempt to access unauthorized areas of the App</Text>
          <Text style={styles.bulletPoint}>• Upload malicious code or viruses</Text>
          <Text style={styles.bulletPoint}>• Misrepresent your identity or affiliation</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Medical Disclaimer</Text>
          <Text style={styles.important}>
            IMPORTANT: This App is NOT a substitute for professional medical advice.
          </Text>
          <Text style={styles.paragraph}>
            • We do not provide medical advice or diagnoses
          </Text>
          <Text style={styles.paragraph}>
            • Medicine information is provided by pharmacies and may not be complete
          </Text>
          <Text style={styles.paragraph}>
            • Always consult healthcare professionals before taking medication
          </Text>
          <Text style={styles.paragraph}>
            • We are not responsible for medical outcomes
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. Accuracy of Information</Text>
          <Text style={styles.paragraph}>
            While we strive for accuracy, we cannot guarantee that:
          </Text>
          <Text style={styles.bulletPoint}>• Medicine availability information is current</Text>
          <Text style={styles.bulletPoint}>• Pharmacy working hours are up-to-date</Text>
          <Text style={styles.bulletPoint}>• Location data is 100% accurate</Text>
          <Text style={styles.paragraph}>
            Users should verify information directly with pharmacies before visiting.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. Location Services</Text>
          <Text style={styles.paragraph}>
            The App uses your device's location services to provide nearby pharmacy information. Location data usage is subject to our Privacy Policy. You can disable location access at any time, though this may limit app functionality.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. Chat Feature</Text>
          <Text style={styles.paragraph}>
            When using the chat feature:
          </Text>
          <Text style={styles.bulletPoint}>• Messages are stored on secure servers</Text>
          <Text style={styles.bulletPoint}>• Pharmacy owners can see your name and messages</Text>
          <Text style={styles.bulletPoint}>• We may moderate chats to prevent abuse</Text>
          <Text style={styles.bulletPoint}>• Inappropriate behavior may result in account suspension</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>9. Intellectual Property</Text>
          <Text style={styles.paragraph}>
            All content, features, and functionality of the App are owned by Pharmacy Finder and are protected by copyright, trademark, and other laws. You may not:
          </Text>
          <Text style={styles.bulletPoint}>• Copy or reproduce app content without permission</Text>
          <Text style={styles.bulletPoint}>• Reverse engineer or decompile the App</Text>
          <Text style={styles.bulletPoint}>• Use our trademarks without authorization</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>10. Limitation of Liability</Text>
          <Text style={styles.paragraph}>
            To the fullest extent permitted by law, Pharmacy Finder shall not be liable for:
          </Text>
          <Text style={styles.bulletPoint}>• Indirect, incidental, or consequential damages</Text>
          <Text style={styles.bulletPoint}>• Loss of data or profits</Text>
          <Text style={styles.bulletPoint}>• Service interruptions or errors</Text>
          <Text style={styles.bulletPoint}>• Third-party pharmacy actions or omissions</Text>
          <Text style={styles.bulletPoint}>• Medical outcomes from medication use</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>11. Third-Party Services</Text>
          <Text style={styles.paragraph}>
            The App may contain links to third-party services (e.g., Google Maps). We are not responsible for the content or practices of these third-party services.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>12. Modifications to Service</Text>
          <Text style={styles.paragraph}>
            We reserve the right to:
          </Text>
          <Text style={styles.bulletPoint}>• Modify or discontinue features at any time</Text>
          <Text style={styles.bulletPoint}>• Update these Terms and Conditions</Text>
          <Text style={styles.bulletPoint}>• Change pricing (with notice)</Text>
          <Text style={styles.paragraph}>
            Continued use of the App after changes constitutes acceptance of new terms.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>13. Termination</Text>
          <Text style={styles.paragraph}>
            We may terminate or suspend your access immediately, without prior notice, for any breach of these Terms. Upon termination, your right to use the App will cease immediately.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>14. Governing Law</Text>
          <Text style={styles.paragraph}>
            These Terms shall be governed by and construed in accordance with the laws of [Your Jurisdiction], without regard to its conflict of law provisions.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>15. Contact Information</Text>
          <Text style={styles.paragraph}>
            For questions about these Terms and Conditions, contact us at:
          </Text>
          <Text style={styles.contact}>Email: support@pharmacyfinder.com</Text>
          <Text style={styles.contact}>Address: [Your Business Address]</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.agreement}>
            By using Pharmacy Finder, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions.
          </Text>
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
  important: {
    fontSize: 15,
    lineHeight: 24,
    color: '#ef4444',
    fontWeight: '700',
    marginBottom: 12,
    backgroundColor: '#fef2f2',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
  },
  contact: {
    fontSize: 15,
    lineHeight: 24,
    color: '#10b981',
    fontWeight: '600',
    marginBottom: 6,
  },
  agreement: {
    fontSize: 15,
    lineHeight: 24,
    color: '#1f2937',
    fontWeight: '600',
    fontStyle: 'italic',
    backgroundColor: '#f0fdf4',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
});

export default TermsAndConditionsScreen;
