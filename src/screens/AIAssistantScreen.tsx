// src/screens/AIAssistantScreen.tsx
// AI Assistant screen - Gemini chat (placeholder)

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const AIAssistantScreen = () => {

  return (
    <View style={styles.container}>
      <Text style={styles.text}>🤖 AI Assistant</Text>
      <Text style={styles.subtitle}>AI chat coming soon...</Text>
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
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
});

export default AIAssistantScreen;
