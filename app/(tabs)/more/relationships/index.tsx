import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';

export default function RelationshipsScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Remedy Relationships' }} />
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.iconContainer}>
            <Ionicons
              name="git-network-outline"
              size={64}
              color={colors.primary[300]}
            />
          </View>
          <Text style={styles.title}>Coming Soon</Text>
          <Text style={styles.subtitle}>
            Remedy relationship data is being compiled from Boericke's
            Relationship sections.
          </Text>
          <View style={styles.typesContainer}>
            <Text style={styles.typesHeading}>Relationship types planned:</Text>
            {[
              'Complementary',
              'Inimical',
              'Antidote',
              'Follows well',
              'Compare',
              'Similar',
              'Acute of',
              'Chronic of',
            ].map((type) => (
              <View key={type} style={styles.typeRow}>
                <Ionicons
                  name="ellipse"
                  size={6}
                  color={colors.primary[400]}
                />
                <Text style={styles.typeText}>{type}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.light },
  content: {
    padding: 32,
    alignItems: 'center',
  },
  iconContainer: {
    marginTop: 32,
    marginBottom: 24,
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.gray[800],
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: colors.gray[500],
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  typesContainer: {
    alignSelf: 'stretch',
    backgroundColor: colors.surface.light,
    borderRadius: 12,
    padding: 16,
  },
  typesHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.gray[600],
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 5,
  },
  typeText: { fontSize: 14, color: colors.gray[700] },
});
