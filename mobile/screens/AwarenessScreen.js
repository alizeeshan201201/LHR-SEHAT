import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const AwarenessScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>📰</Text>
      <Text style={styles.title}>Health Awareness</Text>
      <Text style={styles.subtitle}>Coming Soon...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f4ff',
  },
  icon: {
    fontSize: 60,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
});

export default AwarenessScreen;