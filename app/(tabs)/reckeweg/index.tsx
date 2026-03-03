import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import { useReferenceDB } from '@/src/db/providers';
import type { ReckewegRemedy } from '@/src/db/types';

const ITEM_HEIGHT = 72;

function RemedyRow({ item }: { item: ReckewegRemedy }) {
  const router = useRouter();
  return (
    <Pressable
      style={styles.row}
      onPress={() => router.push(`/(tabs)/reckeweg/${item.id}` as any)}
    >
      <View style={styles.codeBadge}>
        <Text style={styles.codeText}>{item.code}</Text>
      </View>
      <View style={styles.rowBody}>
        <Text style={styles.remedyName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.indication} numberOfLines={2}>
          {item.indication}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
    </Pressable>
  );
}

const MemoRow = React.memo(RemedyRow);

export default function ReckewegScreen() {
  const db = useReferenceDB();
  const [remedies, setRemedies] = useState<ReckewegRemedy[]>([]);
  const [filtered, setFiltered] = useState<ReckewegRemedy[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.getAllAsync<ReckewegRemedy>(
      'SELECT id, code, name, indication, composition, dosage, side_effects FROM reckeweg_remedies ORDER BY id ASC'
    )
      .then((rows) => {
        setRemedies(rows);
        setFiltered(rows);
      })
      .finally(() => setLoading(false));
  }, [db]);

  const handleSearch = useCallback(
    (text: string) => {
      setQuery(text);
      if (!text.trim()) {
        setFiltered(remedies);
        return;
      }
      const lower = text.toLowerCase();
      setFiltered(
        remedies.filter(
          (r) =>
            r.code.toLowerCase().includes(lower) ||
            r.name.toLowerCase().includes(lower) ||
            r.indication.toLowerCase().includes(lower)
        )
      );
    },
    [remedies]
  );

  return (
    <>
      <Stack.Screen options={{ title: 'Reckeweg' }} />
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
            placeholder="Search remedies or indications…"
            placeholderTextColor={colors.gray[400]}
            value={query}
            onChangeText={handleSearch}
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
            getItemLayout={(_, index) => ({
              length: ITEM_HEIGHT,
              offset: ITEM_HEIGHT * index,
              index,
            })}
            ItemSeparatorComponent={() => (
              <View style={styles.separator} />
            )}
            ListEmptyComponent={
              <View style={styles.centered}>
                <Ionicons
                  name="flask-outline"
                  size={40}
                  color={colors.gray[300]}
                />
                <Text style={styles.emptyText}>No results found</Text>
              </View>
            }
            contentContainerStyle={
              filtered.length === 0 ? styles.emptyContainer : undefined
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
  emptyText: {
    marginTop: 12,
    fontSize: 15,
    color: colors.gray[500],
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.light,
    marginHorizontal: 12,
    marginVertical: 8,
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.background.light,
    minHeight: ITEM_HEIGHT,
  },
  codeBadge: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  codeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
  rowBody: { flex: 1, marginRight: 8 },
  remedyName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray[900],
    marginBottom: 3,
  },
  indication: {
    fontSize: 12,
    color: colors.gray[500],
    lineHeight: 17,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.gray[200],
    marginLeft: 70,
  },
});
