import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { colors } from '@/src/theme/colors';
import { RubricRow } from '@/src/components/repertory/RubricRow';
import { useTopRubrics, useChildRubrics } from '@/src/hooks/useRepertory';
import type { RepRubric } from '@/src/db/types';

export default function ChapterScreen() {
  const { chapterId } = useLocalSearchParams<{ chapterId: string }>();
  const router = useRouter();
  const id = chapterId ? parseInt(chapterId, 10) : null;

  const { rubrics: topRubrics, loading } = useTopRubrics(id);
  const { children, loadChildren } = useChildRubrics();
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const handleToggle = useCallback(
    (rubric: RepRubric) => {
      setExpanded((prev) => {
        const next = new Set(prev);
        if (next.has(rubric.id)) {
          next.delete(rubric.id);
        } else {
          next.add(rubric.id);
          loadChildren(rubric.id);
        }
        return next;
      });
    },
    [loadChildren]
  );

  const handlePress = useCallback(
    (rubric: RepRubric) => {
      if (rubric.remedy_count > 0) {
        router.push({
          pathname: '/(tabs)/repertory/rubric/[rubricId]' as any,
          params: { rubricId: rubric.id.toString() },
        });
      } else {
        // If no remedies, toggle expand instead
        handleToggle(rubric);
      }
    },
    [router, handleToggle]
  );

  // Build a flat list from the tree for FlatList rendering
  const flatData = useMemo(() => {
    const result: { rubric: RepRubric; hasChildren: boolean }[] = [];

    function addRubrics(rubrics: RepRubric[]) {
      for (const rubric of rubrics) {
        const childList = children[rubric.id];
        const hasKids = childList ? childList.length > 0 : rubric.remedy_count === 0;
        result.push({ rubric, hasChildren: hasKids });

        if (expanded.has(rubric.id) && childList) {
          addRubrics(childList);
        }
      }
    }

    addRubrics(topRubrics);
    return result;
  }, [topRubrics, children, expanded]);

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Chapter' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
          <Text style={styles.loadingText}>Loading rubrics...</Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Rubrics',
          headerRight: () => (
            <Text style={styles.countBadge}>
              {topRubrics.length} rubrics
            </Text>
          ),
        }}
      />
      <View style={styles.container}>
        {flatData.length === 0 ? (
          <View style={styles.centered}>
            <Text style={styles.emptyTitle}>No rubrics in this chapter</Text>
          </View>
        ) : (
          <FlatList
            data={flatData}
            renderItem={({ item }) => (
              <RubricRow
                rubric={item.rubric}
                hasChildren={item.hasChildren}
                isExpanded={expanded.has(item.rubric.id)}
                onPress={handlePress}
                onToggle={handleToggle}
              />
            )}
            keyExtractor={(item) => item.rubric.id.toString()}
            getItemLayout={(_, index) => ({
              length: 40,
              offset: 40 * index,
              index,
            })}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
    fontSize: 16,
    color: colors.gray[500],
  },
  countBadge: {
    fontSize: 13,
    color: colors.primary[600],
    marginRight: 8,
  },
});
