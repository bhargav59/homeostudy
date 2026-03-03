import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { FlashList, FlashListRef } from '@shopify/flash-list';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import { SearchBar } from '@/src/components/ui/SearchBar';
import { AlphabetIndex } from '@/src/components/ui/AlphabetIndex';
import { RemedyCard } from '@/src/components/materia-medica/RemedyCard';
import {
  useRemedies,
  useRemedySearch,
  useRemedyLetters,
} from '@/src/hooks/useRemedies';
import { useMMSearch } from '@/src/hooks/useMateriaMedica';
import type { Remedy, MMEntry } from '@/src/db/types';

type SearchMode = 'name' | 'content';

type FTSResult = MMEntry & {
  remedy_name: string;
  remedy_abbr: string;
  book_title: string;
  rank: number;
};

function FTSResultCard({
  result,
  onPress,
}: {
  result: FTSResult;
  onPress: (result: FTSResult) => void;
}) {
  const snippet = result.content.slice(0, 150).trim() + '...';
  return (
    <Pressable
      style={styles.ftsCard}
      onPress={() => onPress(result)}
      android_ripple={{ color: colors.primary[100] }}
    >
      <View style={styles.ftsHeader}>
        <View style={styles.ftsAbbrBadge}>
          <Text style={styles.ftsAbbrText}>{result.remedy_abbr}</Text>
        </View>
        <Text style={styles.ftsRemedyName} numberOfLines={1}>
          {result.remedy_name}
        </Text>
      </View>
      <Text style={styles.ftsSnippet} numberOfLines={3}>
        {snippet}
      </Text>
      <Text style={styles.ftsBookLabel}>{result.book_title}</Text>
    </Pressable>
  );
}

export default function MateriaMedicaScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMode, setSearchMode] = useState<SearchMode>('name');
  const listRef = useRef<FlashListRef<Remedy>>(null);

  const { remedies, loading } = useRemedies();
  const { results: nameResults, loading: nameSearchLoading } =
    useRemedySearch(searchQuery);
  const { results: ftsResults, loading: ftsSearchLoading } =
    useMMSearch(searchMode === 'content' ? searchQuery : '');
  const letters = useRemedyLetters();

  const isSearching = searchQuery.length > 0;
  const isContentSearch = isSearching && searchMode === 'content';

  const handleRemedyPress = useCallback(
    (remedy: Remedy) => {
      router.push({
        pathname: '/(tabs)/materia-medica/remedy/[remedyId]' as any,
        params: { remedyId: remedy.id.toString() },
      });
    },
    [router]
  );

  const handleFTSResultPress = useCallback(
    (result: FTSResult) => {
      router.push({
        pathname: '/(tabs)/materia-medica/remedy/[remedyId]' as any,
        params: { remedyId: result.remedy_id.toString() },
      });
    },
    [router]
  );

  const handleLetterPress = useCallback(
    (letter: string) => {
      if (!remedies.length) return;
      const index = remedies.findIndex(
        (r) => r.name.charAt(0).toUpperCase() === letter
      );
      if (index >= 0) {
        listRef.current?.scrollToIndex({ index, animated: true });
      }
    },
    [remedies]
  );

  const renderRemedyItem = useCallback(
    ({ item }: { item: Remedy }) => (
      <RemedyCard remedy={item} onPress={handleRemedyPress} />
    ),
    [handleRemedyPress]
  );

  const renderFTSItem = useCallback(
    ({ item }: { item: FTSResult }) => (
      <FTSResultCard result={item} onPress={handleFTSResultPress} />
    ),
    [handleFTSResultPress]
  );

  const displayRemedies = isSearching && searchMode === 'name' ? nameResults : remedies;
  const searchLoading = searchMode === 'name' ? nameSearchLoading : ftsSearchLoading;

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Materia Medica',
          headerRight: () => (
            <Text style={styles.countBadge}>
              {isContentSearch
                ? `${ftsResults.length} results`
                : `${displayRemedies.length} remedies`}
            </Text>
          ),
        }}
      />
      <View style={styles.container}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={
            searchMode === 'content'
              ? 'Search in content (e.g. "burning pain")...'
              : 'Search remedies by name...'
          }
        />

        {/* Search mode toggle - visible when searching */}
        {isSearching && (
          <View style={styles.modeToggle}>
            <Pressable
              style={[
                styles.modeButton,
                searchMode === 'name' && styles.modeButtonActive,
              ]}
              onPress={() => setSearchMode('name')}
            >
              <Ionicons
                name="text-outline"
                size={14}
                color={
                  searchMode === 'name' ? '#fff' : colors.primary[600]
                }
              />
              <Text
                style={[
                  styles.modeButtonText,
                  searchMode === 'name' && styles.modeButtonTextActive,
                ]}
              >
                Name
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.modeButton,
                searchMode === 'content' && styles.modeButtonActive,
              ]}
              onPress={() => setSearchMode('content')}
            >
              <Ionicons
                name="document-text-outline"
                size={14}
                color={
                  searchMode === 'content' ? '#fff' : colors.primary[600]
                }
              />
              <Text
                style={[
                  styles.modeButtonText,
                  searchMode === 'content' &&
                    styles.modeButtonTextActive,
                ]}
              >
                Content
              </Text>
            </Pressable>
          </View>
        )}

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
            <Text style={styles.loadingText}>Loading remedies...</Text>
          </View>
        ) : isContentSearch ? (
          // FTS content search results
          ftsSearchLoading ? (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color={colors.primary[500]} />
              <Text style={styles.loadingText}>Searching content...</Text>
            </View>
          ) : ftsResults.length === 0 ? (
            <View style={styles.centered}>
              <Ionicons
                name="search-outline"
                size={48}
                color={colors.gray[300]}
              />
              <Text style={styles.emptyTitle}>No content matches</Text>
              <Text style={styles.emptySubtitle}>
                No materia medica content matches "{searchQuery}"
              </Text>
            </View>
          ) : (
            <FlashList
              data={ftsResults}
              renderItem={renderFTSItem}
              keyExtractor={(item) => `fts-${item.id}`}
            />
          )
        ) : displayRemedies.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons
              name={isSearching ? 'search-outline' : 'book-outline'}
              size={48}
              color={colors.gray[300]}
            />
            <Text style={styles.emptyTitle}>
              {isSearching ? 'No results found' : 'No remedies available'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {isSearching
                ? `No remedies match "${searchQuery}"`
                : 'Build the reference database to populate remedies.'}
            </Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            <FlashList
              ref={listRef as any}
              data={displayRemedies}
              renderItem={renderRemedyItem}
              keyExtractor={(item) => item.id.toString()}
            />
            {!isSearching && letters.length > 0 && (
              <AlphabetIndex
                letters={letters}
                onLetterPress={handleLetterPress}
              />
            )}
          </View>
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
  listContainer: {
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
  countBadge: {
    fontSize: 13,
    color: colors.primary[600],
    marginRight: 8,
  },
  modeToggle: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 8,
    gap: 8,
  },
  modeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primary[300],
    backgroundColor: '#fff',
  },
  modeButtonActive: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
  },
  modeButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary[600],
  },
  modeButtonTextActive: {
    color: '#fff',
  },
  ftsCard: {
    marginHorizontal: 16,
    marginTop: 8,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  ftsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  ftsAbbrBadge: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  ftsAbbrText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  ftsRemedyName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray[900],
    flex: 1,
  },
  ftsSnippet: {
    fontSize: 13,
    color: colors.gray[600],
    lineHeight: 18,
  },
  ftsBookLabel: {
    marginTop: 6,
    fontSize: 11,
    color: colors.gray[400],
    fontStyle: 'italic',
  },
});
