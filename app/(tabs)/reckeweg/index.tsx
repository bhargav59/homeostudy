import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { colors } from '@/src/theme/colors';

export default function ReckewegScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Reckeweg' }} />
      <View style={styles.container}>
        <Text style={styles.icon}>💊</Text>
        <Text style={styles.title}>Reckeweg R1-R99</Text>
        <Text style={styles.subtitle}>
          Browse Dr. Reckeweg complex remedies with indications, composition, and dosage.
        </Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.background.light,
  },
  icon: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.gray[900],
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.gray[500],
    textAlign: 'center',
    lineHeight: 24,
  },
});
