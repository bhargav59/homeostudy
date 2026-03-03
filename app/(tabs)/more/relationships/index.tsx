import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import { useReferenceDB } from '@/src/db/providers';

interface RelationshipRow {
  id: number;
  remedy_id: number;
  related_id: number;
  relationship: string;
  source: string | null;
  notes: string | null;
  remedy_abbr: string;
  remedy_name: string;
  related_abbr: string;
  related_name: string;
}

const TYPE_LABELS: Record<string, string> = {
  complementary: 'Complementary',
  inimical: 'Inimical',
  antidote: 'Antidote',
  follows_well: 'Follows Well',
  followed_well_by: 'Followed By',
  compare: 'Compare',
  similar: 'Similar',
  acute_of: 'Acute Of',
  chronic_of: 'Chronic Of',
  collateral: 'Collateral',
};

const TYPE_COLORS: Record<string, string> = {
  complementary: colors.primary[600],
  inimical: colors.error,
  antidote: '#7c3aed',
  follows_well: '#0284c7',
  followed_well_by: '#0284c7',
  compare: '#b45309',
  similar: '#b45309',
  acute_of: '#4f46e5',
  chronic_of: '#4f46e5',
  collateral: colors.gray[600],
};

const TYPE_BG: Record<string, string> = {
  complementary: colors.primary[50],
  inimical: '#fef2f2',
  antidote: '#f5f3ff',
  follows_well: '#e0f2fe',
  followed_well_by: '#e0f2fe',
  compare: '#fef3c7',
  similar: '#fef3c7',
  acute_of: '#eef2ff',
  chronic_of: '#eef2ff',
  collateral: colors.gray[100],
};

function TypeBadge({ type }: { type: string }) {
  const label = TYPE_LABELS[type] ?? type;
  const fg = TYPE_COLORS[type] ?? colors.gray[600];
  const bg = TYPE_BG[type] ?? colors.gray[100];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
}

const MemoRow = React.memo(function RelRow({
  item,
}: {
  item: RelationshipRow;
}) {
  const router = useRouter();

  return (
    <View style={styles.row}>
      <View style={styles.rowTop}>
        <Pressable
          onPress={() =>
            router.push(
              `/(tabs)/materia-medica/remedy/${item.remedy_id}` as any
            )
          }
        >
          <Text style={styles.remedyAbbr}>{item.remedy_abbr}</Text>
        </Pressable>
        <Ionicons
          name="arrow-forward"
          size={14}
          color={colors.gray[400]}
          style={styles.arrow}
        />
        <Pressable
          onPress={() =>
            router.push(
              `/(tabs)/materia-medica/remedy/${item.related_id}` as any
            )
          }
        >
          <Text style={styles.relatedAbbr}>{item.related_abbr}</Text>
        </Pressable>
        <View style={styles.badgeWrap}>
          <TypeBadge type={item.relationship} />
        </View>
      </View>
      <View style={styles.rowNames}>
        <Text style={styles.smallName} numberOfLines={1}>
          {item.remedy_name}
        </Text>
        <Text style={styles.smallSep}>→</Text>
        <Text style={styles.smallName} numberOfLines={1}>
          {item.related_name}
        </Text>
      </View>
      {item.notes ? (
        <Text style={styles.notes} numberOfLines={2}>
          {item.notes}
        </Text>
      ) : null}
    </View>
  );
});

const ALL_FILTER = '__all__';

export default function RelationshipsScreen() {
  const db = useReferenceDB();
  const [rows, setRows] = useState<RelationshipRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [activeType, setActiveType] = useState(ALL_FILTER);

  useEffect(() => {
    db.getAllAsync<RelationshipRow>(
      `SELECT rr.id, rr.remedy_id, rr.related_id, rr.relationship, rr.source, rr.notes,
              r1.abbr AS remedy_abbr, r1.name AS remedy_name,
              r2.abbr AS related_abbr, r2.name AS related_name
       FROM remedy_relationships rr
       JOIN remedies r1 ON r1.id = rr.remedy_id
       JOIN remedies r2 ON r2.id = rr.related_id
       ORDER BY r1.abbr ASC, rr.relationship ASC`
    )
      .then(setRows)
      .finally(() => setLoading(false));
  }, [db]);

  const availableTypes = useMemo(() => {
    const seen = new Set<string>();
    rows.forEach((r) => seen.add(r.relationship));
    return Array.from(seen).sort();
  }, [rows]);

  const filtered = useMemo(() => {
    let result = rows;
    if (activeType !== ALL_FILTER) {
      result = result.filter((r) => r.relationship === activeType);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(
        (r) =>
          r.remedy_abbr.toLowerCase().includes(q) ||
          r.remedy_name.toLowerCase().includes(q) ||
          r.related_abbr.toLowerCase().includes(q) ||
          r.related_name.toLowerCase().includes(q)
      );
    }
    return result;
  }, [rows, activeType, query]);

  return (
    <>
      <Stack.Screen options={{ title: 'Remedy Relationships' }} />
      <View style={styles.container}>
        {/* Search */}
        <View style={styles.searchRow}>
          <Ionicons
            name="search-outline"
            size={18}
            color={colors.gray[400]}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search remedy name or abbreviation…"
            placeholderTextColor={colors.gray[400]}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="while-editing"
          />
        </View>

        {/* Type filter pills */}
        {!loading && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterBar}
          >
            <Pressable
              style={[
                styles.pill,
                activeType === ALL_FILTER && styles.pillActive,
              ]}
              onPress={() => setActiveType(ALL_FILTER)}
            >
              <Text
                style={[
                  styles.pillText,
                  activeType === ALL_FILTER && styles.pillTextActive,
                ]}
              >
                All
              </Text>
            </Pressable>
            {availableTypes.map((type) => (
              <Pressable
                key={type}
                style={[
                  styles.pill,
                  activeType === type && styles.pillActive,
                ]}
                onPress={() => setActiveType(type)}
              >
                <Text
                  style={[
                    styles.pillText,
                    activeType === type && styles.pillTextActive,
                  ]}
                >
                  {TYPE_LABELS[type] ?? type}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => <MemoRow item={item} />}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              <View style={styles.centered}>
                <Ionicons
                  name="git-network-outline"
                  size={40}
                  color={colors.gray[300]}
                />
                <Text style={styles.emptyText}>No results found</Text>
              </View>
            }
            contentContainerStyle={
              filtered.length === 0 ? styles.emptyContainer : styles.listPad
            }
          />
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
  emptyContainer: { flexGrow: 1 },
  listPad: { paddingBottom: 24 },
  emptyText: { marginTop: 12, fontSize: 15, color: colors.gray[500] },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.light,
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray[200],
    paddingHorizontal: 10,
  },
  searchIcon: { marginRight: 6 },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 15,
    color: colors.gray[900],
  },
  filterBar: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.gray[100],
    borderWidth: 1,
    borderColor: colors.gray[200],
    marginRight: 6,
  },
  pillActive: {
    backgroundColor: colors.primary[600],
    borderColor: colors.primary[600],
  },
  pillText: { fontSize: 13, color: colors.gray[700], fontWeight: '500' },
  pillTextActive: { color: '#fff' },
  row: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.background.light,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  remedyAbbr: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary[700],
  },
  arrow: { marginHorizontal: 6 },
  relatedAbbr: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.gray[800],
  },
  badgeWrap: { flex: 1, alignItems: 'flex-end' },
  badge: {
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: { fontSize: 11, fontWeight: '600' },
  rowNames: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  smallName: {
    fontSize: 12,
    color: colors.gray[500],
    flex: 1,
  },
  smallSep: {
    fontSize: 11,
    color: colors.gray[400],
  },
  notes: {
    marginTop: 4,
    fontSize: 12,
    color: colors.gray[500],
    fontStyle: 'italic',
    lineHeight: 17,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.gray[200],
  },
});
