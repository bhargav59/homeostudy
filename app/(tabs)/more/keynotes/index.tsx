import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Stack, useRouter } from 'expo-router';
import { colors } from '@/src/theme/colors';
import { SearchBar } from '@/src/components/ui/SearchBar';
import { useReferenceDB } from '@/src/db/providers';
import { useFontSize } from '@/src/hooks/useFontSize';
import {
  getAllKeynotes,
  searchKeynotes,
} from '@/src/db/reference/materia-medica';
import type { Keynote } from '@/src/db/types';

type KeynoteRow = Keynote & { remedy_name: string; remedy_abbr: string };

const KeynoteItem = React.memo(function KeynoteItem({ item }: { item: KeynoteRow }) {
  const router = useRouter();
  const { fontSize, lineHeight } = useFontSize();

  return (
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <Pressable
          style={styles.abbrBadge}
          onPress={() =>
            router.push(
              `/(tabs)/materia-medica/remedy/${item.remedy_id}` as any
            )
          }
        >
          <Text style={styles.abbrText}>{item.remedy_abbr}</Text>
        </Pressable>
        <Text style={styles.remedyName} numberOfLines={1}>
          {item.remedy_name}
        </Text>
        {item.category ? (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
        ) : null}
      </View>
      <Text style={[styles.keynoteText, { fontSize, lineHeight }]}>
        {item.keynote_text}
      </Text>
    </View>
  );
});

export default function KeynotesScreen() {
  const db = useReferenceDB();
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<KeynoteRow[]>([]);
  const [loading, setLoading] = useState(true);
  const cancelRef = useRef(false);

  useEffect(() => {
    cancelRef.current = false;
    setLoading(true);

    const run = async () => {
      try {
        let results: KeynoteRow[];
        if (query.trim().length > 1) {
          const ftsQuery = query.trim() + '*';
          results = await searchKeynotes(db, ftsQuery, 200) as KeynoteRow[];
        } else {
          results = await getAllKeynotes(db, 500, 0) as KeynoteRow[];
        }
        if (!cancelRef.current) {
          setItems(results);
        }
      } finally {
        if (!cancelRef.current) setLoading(false);
      }
    };

    const timer = setTimeout(run, query ? 300 : 0);
    return () => {
      clearTimeout(timer);
      cancelRef.current = true;
    };
  }, [db, query]);

  const renderItem = useCallback(
    ({ item }: { item: KeynoteRow }) => <KeynoteItem item={item} />,
    []
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Keynotes',
          headerRight: () => (
            <Text style={styles.countBadge}>{items.length} keynotes</Text>
          ),
        }}
      />
      <View style={styles.container}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search keynotes..."
        />
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
            <Text style={styles.loadingText}>Loading keynotes...</Text>
          </View>
        ) : items.length === 0 ? (
          <View style={styles.centered}>
            <Text style={styles.emptyTitle}>No keynotes found</Text>
            {query ? (
              <Text style={styles.emptySubtitle}>No matches for "{query}"</Text>
            ) : null}
          </View>
        ) : (
          <FlashList
            data={items}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.light },
  listContent: { paddingBottom: 24 },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: { marginTop: 12, fontSize: 15, color: colors.gray[500] },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.gray[700],
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.gray[500],
    marginTop: 8,
    textAlign: 'center',
  },
  countBadge: {
    fontSize: 13,
    color: colors.primary[600],
    marginRight: 8,
  },
  item: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[200],
    backgroundColor: colors.background.light,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  abbrBadge: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  abbrText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  remedyName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray[800],
    flex: 1,
  },
  categoryBadge: {
    backgroundColor: colors.gray[100],
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryText: { fontSize: 10, color: colors.gray[500] },
  keynoteText: {
    color: colors.gray[700],
  },
});
