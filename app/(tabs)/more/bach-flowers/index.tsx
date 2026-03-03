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
import type { BachFlower } from '@/src/db/types';

const GROUP_COLORS: Record<string, string> = {
  'Concealing Troubles': '#7c3aed',
  'Unknown Fears': '#2563eb',
  'Over-care for Others': '#0d9488',
  'Serving Others': '#10b981',
  Uncertainty: '#f59e0b',
  'Known Fears': '#ef4444',
  'Lack of Interest': '#6b7280',
  Loneliness: '#ec4899',
  Despondency: '#64748b',
  'Over-sensitivity': '#8b5cf6',
  Terror: '#dc2626',
};

function FlowerCard({ flower }: { flower: BachFlower }) {
  const [expanded, setExpanded] = useState(false);
  const accentColor = flower.group_name
    ? GROUP_COLORS[flower.group_name] ?? colors.primary[600]
    : colors.primary[600];

  return (
    <Pressable style={styles.card} onPress={() => setExpanded((v) => !v)}>
      <View style={styles.cardHeader}>
        <View style={[styles.numberBadge, { backgroundColor: accentColor }]}>
          <Text style={styles.numberText}>{flower.number ?? '—'}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.flowerName}>{flower.name}</Text>
          {flower.latin_name ? (
            <Text style={styles.latinName}>{flower.latin_name}</Text>
          ) : null}
          {flower.group_name ? (
            <Text style={[styles.groupName, { color: accentColor }]}>
              {flower.group_name}
            </Text>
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
          <Text style={styles.description}>{flower.description}</Text>
          {flower.indications ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Indications</Text>
              <Text style={styles.sectionText}>{flower.indications}</Text>
            </View>
          ) : null}
          {flower.positive_state ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Positive Outcome</Text>
              <Text style={styles.sectionText}>{flower.positive_state}</Text>
            </View>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

export default function BachFlowersScreen() {
  const db = useReferenceDB();
  const [flowers, setFlowers] = useState<BachFlower[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.getAllAsync<BachFlower>(
      'SELECT * FROM bach_flowers ORDER BY number ASC'
    )
      .then(setFlowers)
      .finally(() => setLoading(false));
  }, [db]);

  return (
    <>
      <Stack.Screen options={{ title: 'Bach Flowers' }} />
      <View style={styles.container}>
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
          </View>
        ) : flowers.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons name="flower-outline" size={48} color={colors.gray[300]} />
            <Text style={styles.emptyTitle}>No data available</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.listContent}>
            <Text style={styles.intro}>
              Dr. Edward Bach's 38 flower remedies — each treating a specific
              emotional state.
            </Text>
            {flowers.map((flower) => (
              <FlowerCard key={flower.id} flower={flower} />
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  headerText: { flex: 1 },
  flowerName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.gray[900],
  },
  latinName: {
    fontSize: 12,
    color: colors.gray[500],
    fontStyle: 'italic',
  },
  groupName: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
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
