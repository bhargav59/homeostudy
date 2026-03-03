import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import { useReferenceDB } from '@/src/db/providers';

interface ClinicalTipRow {
  id: number;
  remedy_id: number;
  condition: string | null;
  tip_text: string;
  source: string | null;
  sort_order: number;
  remedy_abbr: string;
  remedy_name: string;
}

const MemoRow = React.memo(function TipRow({ item }: { item: ClinicalTipRow }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowHeader}>
        <View style={styles.abbrBadge}>
          <Text style={styles.abbrText} numberOfLines={1}>
            {item.remedy_abbr}
          </Text>
        </View>
        <View style={styles.rowMeta}>
          <Text style={styles.remedyName} numberOfLines={1}>
            {item.remedy_name}
          </Text>
          {item.condition ? (
            <Text style={styles.condition} numberOfLines={1}>
              {item.condition}
            </Text>
          ) : null}
        </View>
      </View>
      <Text style={styles.tipText}>{item.tip_text}</Text>
    </View>
  );
});

export default function ClinicalTipsScreen() {
  const db = useReferenceDB();
  const [tips, setTips] = useState<ClinicalTipRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    db.getAllAsync<ClinicalTipRow>(
      `SELECT ct.id, ct.remedy_id, ct.condition, ct.tip_text, ct.source, ct.sort_order,
              r.abbr AS remedy_abbr, r.name AS remedy_name
       FROM clinical_tips ct
       JOIN remedies r ON r.id = ct.remedy_id
       ORDER BY r.abbr ASC, ct.sort_order ASC`
    )
      .then(setTips)
      .finally(() => setLoading(false));
  }, [db]);

  const filtered = useMemo(() => {
    if (!query.trim()) return tips;
    const q = query.toLowerCase();
    return tips.filter(
      (t) =>
        t.remedy_abbr.toLowerCase().includes(q) ||
        t.remedy_name.toLowerCase().includes(q) ||
        t.tip_text.toLowerCase().includes(q) ||
        (t.condition?.toLowerCase().includes(q) ?? false)
    );
  }, [tips, query]);

  return (
    <>
      <Stack.Screen options={{ title: 'Clinical Tips' }} />
      <View style={styles.container}>
        <View style={styles.searchRow}>
          <Ionicons
            name="search-outline"
            size={18}
            color={colors.gray[400]}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by remedy, condition, or tip…"
            placeholderTextColor={colors.gray[400]}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="while-editing"
          />
        </View>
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
                  name="bulb-outline"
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
  row: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: colors.background.light,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 10,
  },
  abbrBadge: {
    minWidth: 44,
    paddingHorizontal: 8,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  abbrText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
  rowMeta: { flex: 1 },
  remedyName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray[800],
  },
  condition: {
    fontSize: 12,
    color: colors.primary[600],
    fontWeight: '500',
    marginTop: 1,
  },
  tipText: {
    fontSize: 14,
    color: colors.gray[700],
    lineHeight: 21,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.gray[200],
  },
});
