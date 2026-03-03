import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  ScrollView,
  Alert,
  TextInput,
  Platform,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BottomSheet, {
  BottomSheetFlatList,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { colors } from '@/src/theme/colors';
import { SearchBar } from '@/src/components/ui/SearchBar';
import { useActiveSession } from '@/src/hooks/useActiveSession';
import { useRubricSearch } from '@/src/hooks/useRepertory';
import type { RepSessionRubric } from '@/src/db/types';
import type { RubricSearchResult } from '@/src/db/reference/repertory';
import type { RepertorizationResult } from '@/src/utils/repertorization-engine';

const METHOD_OPTIONS: { key: string; label: string }[] = [
  { key: 'sum_of_degrees', label: 'Degrees' },
  { key: 'sum_of_symptoms', label: 'Symptoms' },
  { key: 'eliminatory', label: 'Eliminatory' },
];

// ── Intensity stepper ──────────────────────────────────────────────

const IntensityStepper = React.memo(function IntensityStepper({
  value,
  onDecrement,
  onIncrement,
}: {
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable
        style={[styles.stepBtn, value <= 1 && styles.stepBtnDisabled]}
        onPress={onDecrement}
        disabled={value <= 1}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 2 }}
      >
        <Text style={[styles.stepBtnText, value <= 1 && styles.stepBtnTextDisabled]}>−</Text>
      </Pressable>
      <Text style={styles.stepValue}>{value}</Text>
      <Pressable
        style={[styles.stepBtn, value >= 3 && styles.stepBtnDisabled]}
        onPress={onIncrement}
        disabled={value >= 3}
        hitSlop={{ top: 6, bottom: 6, left: 2, right: 6 }}
      >
        <Text style={[styles.stepBtnText, value >= 3 && styles.stepBtnTextDisabled]}>+</Text>
      </Pressable>
    </View>
  );
});

// ── Rubric row ─────────────────────────────────────────────────────

const RubricRow = React.memo(function RubricRow({
  rubric,
  onRemove,
  onIntensityChange,
  onToggleEliminatory,
}: {
  rubric: RepSessionRubric;
  onRemove: (r: RepSessionRubric) => void;
  onIntensityChange: (r: RepSessionRubric, v: number) => void;
  onToggleEliminatory: (r: RepSessionRubric) => void;
}) {
  return (
    <View style={styles.rubricRow}>
      <Text style={styles.rubricPath} numberOfLines={2}>
        {rubric.rubric_path}
      </Text>
      <View style={styles.rubricControls}>
        <Pressable
          style={[
            styles.elimBtn,
            rubric.is_eliminatory === 1 && styles.elimBtnActive,
          ]}
          onPress={() => onToggleEliminatory(rubric)}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Text
            style={[
              styles.elimBtnText,
              rubric.is_eliminatory === 1 && styles.elimBtnTextActive,
            ]}
          >
            E
          </Text>
        </Pressable>
        <IntensityStepper
          value={rubric.intensity}
          onDecrement={() => onIntensityChange(rubric, Math.max(1, rubric.intensity - 1))}
          onIncrement={() => onIntensityChange(rubric, Math.min(3, rubric.intensity + 1))}
        />
        <Pressable
          onPress={() => onRemove(rubric)}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          style={styles.removeBtn}
        >
          <Ionicons name="close-circle" size={20} color={colors.gray[400]} />
        </Pressable>
      </View>
    </View>
  );
});

// ── Result row ─────────────────────────────────────────────────────

const ResultRow = React.memo(function ResultRow({
  result,
  rank,
}: {
  result: RepertorizationResult;
  rank: number;
}) {
  const barWidth = Math.min(100, (result.totalScore / 30) * 100);
  return (
    <View style={styles.resultRow}>
      <Text style={styles.resultRank}>{rank}</Text>
      <View style={styles.resultMain}>
        <View style={styles.resultHeader}>
          <Text style={styles.resultAbbr}>{result.remedyAbbr}</Text>
          <View style={styles.resultScores}>
            <Text style={styles.resultScore}>{result.totalScore}</Text>
            <Text style={styles.resultSymptoms}>{result.symptomCount}r</Text>
          </View>
        </View>
        <View style={styles.resultBar}>
          <View style={[styles.resultBarFill, { width: `${barWidth}%` as any }]} />
        </View>
      </View>
    </View>
  );
});

// ── Search result row (inside bottom sheet) ────────────────────────

const SearchResultRow = React.memo(function SearchResultRow({
  result,
  onPress,
}: {
  result: RubricSearchResult;
  onPress: (r: RubricSearchResult) => void;
}) {
  return (
    <Pressable
      style={styles.searchResultRow}
      onPress={() => onPress(result)}
      android_ripple={{ color: colors.primary[50] }}
    >
      <Text style={styles.searchResultPath} numberOfLines={2}>
        {result.full_path}
      </Text>
      <View style={styles.searchResultMeta}>
        <Text style={styles.searchResultChapter}>{result.chapter_name}</Text>
        {result.remedy_count > 0 && (
          <View style={styles.searchCountBadge}>
            <Text style={styles.searchCountText}>{result.remedy_count}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
});

// ── Main Screen ────────────────────────────────────────────────────

export default function SessionDetailScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const router = useRouter();
  const id = sessionId ? parseInt(sessionId, 10) : 0;

  const {
    session,
    rubrics,
    loading,
    results,
    scoring,
    hasResults,
    addRubric,
    removeRubric,
    changeIntensity,
    toggleEliminatory,
    changeMethod,
    renameSession,
    runAnalysis,
  } = useActiveSession(id);

  const [searchQuery, setSearchQuery] = useState('');
  const { results: searchResults, loading: searchLoading } =
    useRubricSearch(searchQuery);

  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = ['65%', '90%'];

  const openPicker = useCallback(() => {
    setSearchQuery('');
    sheetRef.current?.snapToIndex(0);
  }, []);

  const closePicker = useCallback(() => {
    sheetRef.current?.close();
  }, []);

  const handleAddRubric = useCallback(
    async (result: RubricSearchResult) => {
      closePicker();
      await addRubric(result);
    },
    [addRubric, closePicker]
  );

  const handleRename = useCallback(() => {
    if (!session) return;
    if (Platform.OS === 'ios') {
      Alert.prompt(
        'Rename Session',
        '',
        (text) => {
          if (text?.trim()) renameSession(text.trim());
        },
        'plain-text',
        session.title ?? ''
      );
    } else {
      // Android: show alert with info only (full editing in a modal is out of scope)
      Alert.alert('Rename', 'Long press not supported on Android yet');
    }
  }, [session, renameSession]);

  const handleDeleteSession = useCallback(() => {
    Alert.alert('Delete Session', 'Delete this session permanently?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => router.back(),
      },
    ]);
  }, [router]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior="close"
      />
    ),
    []
  );

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Session' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
        </View>
      </>
    );
  }

  if (!session) {
    return (
      <>
        <Stack.Screen options={{ title: 'Not Found' }} />
        <View style={styles.centered}>
          <Text style={styles.errorText}>Session not found</Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: session.title ?? 'Untitled Session',
          headerRight: () => (
            <View style={styles.headerButtons}>
              <Pressable
                onPress={handleRename}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 4 }}
              >
                <Ionicons name="pencil-outline" size={20} color={colors.primary[500]} />
              </Pressable>
              <Pressable
                onPress={handleDeleteSession}
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
              >
                <Ionicons name="trash-outline" size={20} color={colors.error} />
              </Pressable>
            </View>
          ),
        }}
      />

      <View style={styles.container}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>

          {/* Method Selector */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Method</Text>
            <View style={styles.methodPills}>
              {METHOD_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.key}
                  style={[
                    styles.methodPill,
                    session.method === opt.key && styles.methodPillActive,
                  ]}
                  onPress={() => changeMethod(opt.key)}
                >
                  <Text
                    style={[
                      styles.methodPillText,
                      session.method === opt.key && styles.methodPillTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Rubrics */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>
                Rubrics ({rubrics.length})
              </Text>
              {rubrics.length > 0 && (
                <Text style={styles.sectionHint}>
                  E = eliminatory
                </Text>
              )}
            </View>

            {rubrics.length === 0 ? (
              <View style={styles.emptyRubrics}>
                <Ionicons
                  name="add-circle-outline"
                  size={32}
                  color={colors.gray[300]}
                />
                <Text style={styles.emptyRubricsText}>
                  No rubrics added yet.{'\n'}Tap "+ Add Rubric" below.
                </Text>
              </View>
            ) : (
              rubrics.map((r) => (
                <RubricRow
                  key={r.id}
                  rubric={r}
                  onRemove={removeRubric}
                  onIntensityChange={changeIntensity}
                  onToggleEliminatory={toggleEliminatory}
                />
              ))
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <Pressable style={styles.addRubricBtn} onPress={openPicker}>
              <Ionicons name="add" size={18} color={colors.primary[600]} />
              <Text style={styles.addRubricBtnText}>Add Rubric</Text>
            </Pressable>
            <Pressable
              style={[
                styles.runBtn,
                (rubrics.length === 0 || scoring) && styles.runBtnDisabled,
              ]}
              onPress={runAnalysis}
              disabled={rubrics.length === 0 || scoring}
            >
              {scoring ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons name="analytics-outline" size={18} color="#fff" />
                  <Text style={styles.runBtnText}>Run Analysis</Text>
                </>
              )}
            </Pressable>
          </View>

          {/* Results */}
          {hasResults && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>
                Results ({results.length} remedies)
              </Text>
              <View style={styles.resultsLegend}>
                <Text style={styles.resultsLegendText}>Score  Rubrics</Text>
              </View>
              {results.slice(0, 30).map((r, i) => (
                <ResultRow key={r.remedyId} result={r} rank={i + 1} />
              ))}
              {results.length > 30 && (
                <Text style={styles.moreResults}>
                  +{results.length - 30} more remedies
                </Text>
              )}
            </View>
          )}
        </ScrollView>
      </View>

      {/* Rubric Picker Bottom Sheet */}
      <BottomSheet
        ref={sheetRef}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.sheetHandle}
      >
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Add Rubric</Text>
          <Pressable onPress={closePicker} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="close" size={22} color={colors.gray[500]} />
          </Pressable>
        </View>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search rubrics (e.g. vertigo, fear)..."
        />
        {searchQuery.length < 2 ? (
          <View style={styles.sheetHint}>
            <Text style={styles.sheetHintText}>
              Type at least 2 characters to search
            </Text>
          </View>
        ) : searchLoading ? (
          <View style={styles.sheetHint}>
            <ActivityIndicator size="small" color={colors.primary[500]} />
          </View>
        ) : searchResults.length === 0 ? (
          <View style={styles.sheetHint}>
            <Text style={styles.sheetHintText}>No rubrics found</Text>
          </View>
        ) : (
          <BottomSheetFlatList
            data={searchResults}
            keyExtractor={(item: RubricSearchResult) => item.id.toString()}
            renderItem={({ item }: { item: RubricSearchResult }) => (
              <SearchResultRow result={item} onPress={handleAddRubric} />
            )}
            keyboardShouldPersistTaps="handled"
          />
        )}
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.light,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: colors.gray[500],
  },
  // Header
  headerButtons: {
    flexDirection: 'row',
    gap: 12,
    paddingRight: 4,
  },
  // Section
  section: {
    marginTop: 16,
    marginHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.gray[500],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  sectionHint: {
    fontSize: 12,
    color: colors.gray[400],
    fontStyle: 'italic',
  },
  // Method pills
  methodPills: {
    flexDirection: 'row',
    gap: 8,
  },
  methodPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.primary[200],
    backgroundColor: '#fff',
  },
  methodPillActive: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
  },
  methodPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary[600],
  },
  methodPillTextActive: {
    color: '#fff',
  },
  // Rubric rows
  emptyRubrics: {
    paddingVertical: 24,
    alignItems: 'center',
    backgroundColor: colors.gray[50],
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray[200],
    borderStyle: 'dashed',
    gap: 8,
  },
  emptyRubricsText: {
    fontSize: 14,
    color: colors.gray[400],
    textAlign: 'center',
    lineHeight: 20,
  },
  rubricRow: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.gray[200],
    padding: 10,
    marginBottom: 6,
  },
  rubricPath: {
    fontSize: 13,
    color: colors.gray[800],
    lineHeight: 18,
    marginBottom: 8,
  },
  rubricControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  // Eliminatory button
  elimBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.gray[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  elimBtnActive: {
    borderColor: colors.warning,
    backgroundColor: '#fef3c7',
  },
  elimBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.gray[400],
  },
  elimBtnTextActive: {
    color: colors.warning,
  },
  // Intensity stepper
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.gray[200],
    overflow: 'hidden',
  },
  stepBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gray[100],
  },
  stepBtnDisabled: {
    backgroundColor: colors.gray[50],
  },
  stepBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary[600],
  },
  stepBtnTextDisabled: {
    color: colors.gray[300],
  },
  stepValue: {
    width: 28,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: colors.gray[800],
  },
  removeBtn: {
    marginLeft: 'auto',
  },
  // Action buttons
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    marginHorizontal: 16,
  },
  addRubricBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.primary[300],
  },
  addRubricBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary[600],
  },
  runBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: colors.primary[500],
  },
  runBtnDisabled: {
    backgroundColor: colors.gray[300],
  },
  runBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  // Results
  resultsLegend: {
    paddingHorizontal: 8,
    marginBottom: 4,
  },
  resultsLegendText: {
    fontSize: 11,
    color: colors.gray[400],
    textAlign: 'right',
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[100],
    gap: 10,
  },
  resultRank: {
    width: 24,
    fontSize: 12,
    color: colors.gray[400],
    textAlign: 'right',
  },
  resultMain: {
    flex: 1,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  resultAbbr: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.gray[900],
  },
  resultScores: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  resultScore: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary[600],
    minWidth: 28,
    textAlign: 'right',
  },
  resultSymptoms: {
    fontSize: 12,
    color: colors.gray[400],
    minWidth: 24,
    textAlign: 'right',
  },
  resultBar: {
    height: 3,
    backgroundColor: colors.gray[100],
    borderRadius: 2,
    overflow: 'hidden',
  },
  resultBarFill: {
    height: '100%',
    backgroundColor: colors.primary[400],
    borderRadius: 2,
  },
  moreResults: {
    textAlign: 'center',
    fontSize: 13,
    color: colors.gray[400],
    paddingVertical: 12,
    fontStyle: 'italic',
  },
  // Bottom Sheet
  sheetBackground: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  sheetHandle: {
    backgroundColor: colors.gray[300],
    width: 40,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 4,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.gray[900],
  },
  sheetHint: {
    flex: 1,
    paddingVertical: 32,
    alignItems: 'center',
  },
  sheetHintText: {
    fontSize: 14,
    color: colors.gray[400],
  },
  searchResultRow: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[100],
  },
  searchResultPath: {
    fontSize: 14,
    color: colors.gray[900],
    lineHeight: 20,
  },
  searchResultMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    gap: 8,
  },
  searchResultChapter: {
    fontSize: 12,
    color: colors.gray[400],
    fontStyle: 'italic',
  },
  searchCountBadge: {
    backgroundColor: colors.primary[100],
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
  },
  searchCountText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary[700],
  },
});
