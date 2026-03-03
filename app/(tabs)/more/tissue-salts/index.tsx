import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
} from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import { useReferenceDB } from '@/src/db/providers';
import type { TissueSalt } from '@/src/db/types';

function SaltCard({ salt }: { salt: TissueSalt }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <Pressable style={styles.card} onPress={() => setExpanded((v) => !v)}>
      <View style={styles.cardHeader}>
        <View style={styles.numberBadge}>
          <Text style={styles.numberText}>{salt.number}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.abbr}>{salt.abbr}</Text>
          <Text style={styles.name}>{salt.name}</Text>
          {salt.common_name ? (
            <Text style={styles.commonName}>{salt.common_name}</Text>
          ) : null}
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.gray[400]}
        />
      </View>
      {expanded && (
        <View style={styles.details}>
          {salt.description ? (
            <Text style={styles.description}>{salt.description}</Text>
          ) : null}
          {salt.indications ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Indications</Text>
              <Text style={styles.sectionText}>{salt.indications}</Text>
            </View>
          ) : null}
          {salt.modalities ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Modalities</Text>
              <Text style={styles.sectionText}>{salt.modalities}</Text>
            </View>
          ) : null}
          {salt.tissue_affinity ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Tissue Affinity</Text>
              <Text style={styles.sectionText}>{salt.tissue_affinity}</Text>
            </View>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

export default function TissueSaltsScreen() {
  const db = useReferenceDB();
  const [salts, setSalts] = useState<TissueSalt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.getAllAsync<TissueSalt>(
      'SELECT * FROM tissue_salts ORDER BY number ASC'
    )
      .then(setSalts)
      .finally(() => setLoading(false));
  }, [db]);

  return (
    <>
      <Stack.Screen options={{ title: 'Tissue Salts' }} />
      <View style={styles.container}>
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
          </View>
        ) : salts.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons name="flask-outline" size={48} color={colors.gray[300]} />
            <Text style={styles.emptyTitle}>No data available</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.listContent}>
            <Text style={styles.intro}>
              The 12 Schussler Biochemic Tissue Salts — mineral salts essential
              for health and cell function.
            </Text>
            {salts.map((salt) => (
              <SaltCard key={salt.id} salt={salt} />
            ))}
          </ScrollView>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface.light },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.gray[700],
    marginTop: 16,
  },
  intro: {
    fontSize: 14,
    color: colors.gray[600],
    lineHeight: 20,
    padding: 16,
    paddingBottom: 8,
  },
  listContent: { paddingBottom: 32 },
  card: {
    marginHorizontal: 12,
    marginVertical: 4,
    backgroundColor: colors.background.light,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray[200],
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
  },
  numberBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  headerText: { flex: 1 },
  abbr: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary[700],
  },
  name: { fontSize: 13, color: colors.gray[700] },
  commonName: { fontSize: 12, color: colors.gray[500], fontStyle: 'italic' },
  details: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.gray[200],
  },
  description: {
    fontSize: 14,
    color: colors.gray[700],
    lineHeight: 20,
    paddingTop: 10,
  },
  section: { marginTop: 10 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary[600],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  sectionText: {
    fontSize: 13,
    color: colors.gray[700],
    lineHeight: 19,
  },
});
