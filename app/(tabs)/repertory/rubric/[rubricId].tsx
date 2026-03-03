import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { colors } from '@/src/theme/colors';
import { RemedyGradeDisplay } from '@/src/components/repertory/RemedyGradeDisplay';
import { useRubric, useRubricRemedies } from '@/src/hooks/useRepertory';

export default function RubricDetailScreen() {
  const { rubricId } = useLocalSearchParams<{ rubricId: string }>();
  const id = rubricId ? parseInt(rubricId, 10) : null;

  const { rubric, loading: rubricLoading } = useRubric(id);
  const { remedies, loading: remediesLoading } = useRubricRemedies(id);

  const loading = rubricLoading || remediesLoading;

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Rubric' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
        </View>
      </>
    );
  }

  if (!rubric) {
    return (
      <>
        <Stack.Screen options={{ title: 'Rubric' }} />
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Rubric not found</Text>
        </View>
      </>
    );
  }

  // Group remedies by grade
  const grade3 = remedies.filter((r) => r.grade >= 3);
  const grade2 = remedies.filter((r) => r.grade === 2);
  const grade1 = remedies.filter((r) => r.grade === 1);

  return (
    <>
      <Stack.Screen
        options={{
          title: rubric.name,
        }}
      />
      <ScrollView style={styles.container}>
        {/* Full path header */}
        <View style={styles.pathHeader}>
          <Text style={styles.pathText}>{rubric.full_path}</Text>
        </View>

        {/* Remedy count */}
        <View style={styles.countRow}>
          <Text style={styles.countLabel}>Remedies:</Text>
          <Text style={styles.countValue}>{remedies.length}</Text>
        </View>

        {/* Remedies display - all grades mixed, styled per grade */}
        {remedies.length === 0 ? (
          <View style={styles.noRemedies}>
            <Text style={styles.noRemediesText}>
              No remedies assigned to this rubric
            </Text>
          </View>
        ) : (
          <>
            {/* Grade legend */}
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <Text style={styles.legendBold}>BOLD</Text>
                <Text style={styles.legendLabel}>= Grade 3</Text>
              </View>
              <View style={styles.legendItem}>
                <Text style={styles.legendItalic}>Italic</Text>
                <Text style={styles.legendLabel}>= Grade 2</Text>
              </View>
              <View style={styles.legendItem}>
                <Text style={styles.legendPlain}>Plain</Text>
                <Text style={styles.legendLabel}>= Grade 1</Text>
              </View>
            </View>

            {/* Remedy chips */}
            <View style={styles.remedyList}>
              {remedies.map((r, index) => (
                <View key={r.id} style={styles.remedyChip}>
                  <RemedyGradeDisplay abbr={r.remedy_abbr} grade={r.grade} />
                  {index < remedies.length - 1 && (
                    <Text style={styles.separator}>, </Text>
                  )}
                </View>
              ))}
            </View>

            {/* Grade breakdown */}
            {grade3.length > 0 && (
              <View style={styles.gradeSection}>
                <Text style={styles.gradeSectionTitle}>
                  Grade 3 ({grade3.length})
                </Text>
                <View style={styles.gradeRemedies}>
                  {grade3.map((r) => (
                    <View key={r.id} style={styles.gradeChip3}>
                      <Text style={styles.gradeChipText3}>
                        {r.remedy_abbr}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {grade2.length > 0 && (
              <View style={styles.gradeSection}>
                <Text style={styles.gradeSectionTitle}>
                  Grade 2 ({grade2.length})
                </Text>
                <View style={styles.gradeRemedies}>
                  {grade2.map((r) => (
                    <View key={r.id} style={styles.gradeChip2}>
                      <Text style={styles.gradeChipText2}>
                        {r.remedy_abbr}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {grade1.length > 0 && (
              <View style={styles.gradeSection}>
                <Text style={styles.gradeSectionTitle}>
                  Grade 1 ({grade1.length})
                </Text>
                <View style={styles.gradeRemedies}>
                  {grade1.map((r) => (
                    <View key={r.id} style={styles.gradeChip1}>
                      <Text style={styles.gradeChipText1}>
                        {r.remedy_abbr}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.light,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: colors.gray[500],
  },
  pathHeader: {
    backgroundColor: colors.primary[50],
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.primary[100],
  },
  pathText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary[800],
    lineHeight: 22,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[200],
    backgroundColor: '#fff',
  },
  countLabel: {
    fontSize: 14,
    color: colors.gray[500],
  },
  countValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary[600],
  },
  noRemedies: {
    padding: 32,
    alignItems: 'center',
  },
  noRemediesText: {
    fontSize: 14,
    color: colors.gray[400],
    fontStyle: 'italic',
  },
  legend: {
    flexDirection: 'row',
    padding: 12,
    paddingHorizontal: 16,
    gap: 20,
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[200],
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendBold: {
    fontWeight: '800',
    fontSize: 12,
    color: colors.gray[700],
  },
  legendItalic: {
    fontStyle: 'italic',
    fontSize: 12,
    color: colors.gray[700],
  },
  legendPlain: {
    fontSize: 12,
    color: colors.gray[700],
  },
  legendLabel: {
    fontSize: 11,
    color: colors.gray[400],
  },
  remedyList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    backgroundColor: '#fff',
  },
  remedyChip: {
    flexDirection: 'row',
  },
  separator: {
    fontSize: 13,
    color: colors.gray[400],
  },
  gradeSection: {
    marginTop: 8,
    padding: 16,
    backgroundColor: '#fff',
  },
  gradeSectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray[600],
    marginBottom: 8,
  },
  gradeRemedies: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  gradeChip3: {
    backgroundColor: colors.primary[600],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  gradeChipText3: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  gradeChip2: {
    backgroundColor: colors.primary[100],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  gradeChipText2: {
    fontSize: 12,
    fontWeight: '500',
    fontStyle: 'italic',
    color: colors.primary[700],
  },
  gradeChip1: {
    backgroundColor: colors.gray[100],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  gradeChipText1: {
    fontSize: 12,
    color: colors.gray[700],
  },
});
