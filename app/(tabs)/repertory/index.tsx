import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import { SearchBar } from '@/src/components/ui/SearchBar';
import { useChapters } from '@/src/hooks/useRepertory';
import { useRubricSearch } from '@/src/hooks/useRepertory';
import type { RepChapter } from '@/src/db/types';
import type { RubricSearchResult } from '@/src/db/reference/repertory';

const KENT_REPERTORY_ID = 1; // Kent's Repertory is always ID 1

function ChapterCard({
  chapter,
  onPress,
}: {
  chapter: RepChapter;
  onPress: (chapter: RepChapter) => void;
}) {
  return (
    <Pressable
      style={styles.chapterCard}
      onPress={() => onPress(chapter)}
      android_ripple={{ color: colors.primary[50] }}
    >
      <Ionicons name="list-outline" size={20} color={colors.primary[500]} />
      <Text style={styles.chapterName}>{chapter.name}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
    </Pressable>
  );
}

function SearchResultCard({
  result,
  onPress,
}: {
  result: RubricSearchResult;
  onPress: (result: RubricSearchResult) => void;
}) {
  return (
    <Pressable
      style={styles.searchCard}
      onPress={() => onPress(result)}
      android_ripple={{ color: colors.primary[50] }}
    >
      <Text style={styles.searchPath} numberOfLines={1}>
        {result.full_path}
      </Text>
      <View style={styles.searchMeta}>
        <Text style={styles.searchChapter}>{result.chapter_name}</Text>
        {result.remedy_count > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{result.remedy_count}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

export default function RepertoryScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const { chapters, loading } = useChapters(KENT_REPERTORY_ID);
  const { results: searchResults, loading: searchLoading } =
    useRubricSearch(searchQuery);

  const isSearching = searchQuery.length > 0;

  const handleChapterPress = useCallback(
    (chapter: RepChapter) => {
      router.push({
        pathname: '/(tabs)/repertory/chapter/[chapterId]' as any,
        params: { chapterId: chapter.id.toString() },
      });
    },
    [router]
  );

  const handleSearchResultPress = useCallback(
    (result: RubricSearchResult) => {
      router.push({
        pathname: '/(tabs)/repertory/rubric/[rubricId]' as any,
        params: { rubricId: result.id.toString() },
      });
    },
    [router]
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: "Kent's Repertory",
        }}
      />
      <View style={styles.container}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search rubrics..."
        />

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
            <Text style={styles.loadingText}>Loading repertory...</Text>
          </View>
        ) : isSearching ? (
          searchLoading ? (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color={colors.primary[500]} />
              <Text style={styles.loadingText}>Searching rubrics...</Text>
            </View>
          ) : searchResults.length === 0 ? (
            <View style={styles.centered}>
              <Ionicons
                name="search-outline"
                size={48}
                color={colors.gray[300]}
              />
              <Text style={styles.emptyTitle}>No rubrics found</Text>
              <Text style={styles.emptySubtitle}>
                No rubrics match "{searchQuery}"
              </Text>
            </View>
          ) : (
            <FlatList
              data={searchResults}
              renderItem={({ item }) => (
                <SearchResultCard
                  result={item}
                  onPress={handleSearchResultPress}
                />
              )}
              keyExtractor={(item) => item.id.toString()}
              style={styles.list}
            />
          )
        ) : chapters.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons name="book-outline" size={48} color={colors.gray[300]} />
            <Text style={styles.emptyTitle}>No repertory data</Text>
            <Text style={styles.emptySubtitle}>
              Build the reference database with Kent's Repertory data.
            </Text>
          </View>
        ) : (
          <FlatList
            data={chapters}
            renderItem={({ item }) => (
              <ChapterCard chapter={item} onPress={handleChapterPress} />
            )}
            keyExtractor={(item) => item.id.toString()}
            style={styles.list}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.light,
  },
  list: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: colors.gray[500],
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
  chapterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[200],
    gap: 12,
  },
  chapterName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: colors.gray[900],
  },
  searchCard: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[100],
  },
  searchPath: {
    fontSize: 14,
    color: colors.gray[900],
    lineHeight: 20,
  },
  searchMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  searchChapter: {
    fontSize: 12,
    color: colors.gray[400],
    fontStyle: 'italic',
  },
  countBadge: {
    backgroundColor: colors.primary[100],
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
  },
  countText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary[700],
  },
});
