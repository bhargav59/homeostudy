import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import { useUserDB } from '@/src/db/providers';
import type { Bookmark } from '@/src/db/types';

type BookmarkWithLabel = Bookmark & { display_label: string };

const TYPE_ICONS: Record<string, React.ComponentProps<typeof Ionicons>['name']> = {
  remedy: 'leaf-outline',
  rubric: 'list-outline',
  mm_entry: 'book-outline',
  keynote: 'key-outline',
};

const TYPE_LABELS: Record<string, string> = {
  remedy: 'Remedy',
  rubric: 'Rubric',
  mm_entry: 'MM Entry',
  keynote: 'Keynote',
};

function BookmarkRow({
  item,
  onDelete,
}: {
  item: BookmarkWithLabel;
  onDelete: (id: number) => void;
}) {
  const icon = TYPE_ICONS[item.target_type] ?? 'bookmark-outline';
  const typeLabel = TYPE_LABELS[item.target_type] ?? item.target_type;

  return (
    <View style={styles.row}>
      <View style={styles.iconContainer}>
        <Ionicons name={icon} size={20} color={colors.primary[600]} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.label} numberOfLines={2}>
          {item.label ?? `${typeLabel} #${item.target_id}`}
        </Text>
        <Text style={styles.meta}>
          {typeLabel} · {new Date(item.created_at).toLocaleDateString()}
        </Text>
      </View>
      <Pressable
        style={styles.deleteBtn}
        onPress={() => onDelete(item.id)}
        hitSlop={8}
      >
        <Ionicons name="trash-outline" size={18} color={colors.error} />
      </Pressable>
    </View>
  );
}

export default function BookmarksScreen() {
  const db = useUserDB();
  const [bookmarks, setBookmarks] = useState<BookmarkWithLabel[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const rows = await db.getAllAsync<BookmarkWithLabel>(
      `SELECT * FROM bookmarks ORDER BY created_at DESC`
    );
    setBookmarks(rows);
  }, [db]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const handleDelete = useCallback(
    async (id: number) => {
      await db.runAsync('DELETE FROM bookmarks WHERE id = ?', [id]);
      await load();
    },
    [db, load]
  );

  const renderItem = useCallback(
    ({ item }: { item: BookmarkWithLabel }) => (
      <BookmarkRow item={item} onDelete={handleDelete} />
    ),
    [handleDelete]
  );

  return (
    <>
      <Stack.Screen options={{ title: 'Bookmarks' }} />
      <View style={styles.container}>
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
          </View>
        ) : bookmarks.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons
              name="bookmark-outline"
              size={56}
              color={colors.gray[300]}
            />
            <Text style={styles.emptyTitle}>No bookmarks yet</Text>
            <Text style={styles.emptySubtitle}>
              Bookmark remedies, rubrics, and notes to find them quickly later.
            </Text>
          </View>
        ) : (
          <FlatList
            data={bookmarks}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.light },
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
  emptySubtitle: {
    fontSize: 14,
    color: colors.gray[500],
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[200],
    backgroundColor: colors.background.light,
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1 },
  label: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.gray[900],
  },
  meta: { fontSize: 12, color: colors.gray[500], marginTop: 2 },
  deleteBtn: { padding: 4 },
});
