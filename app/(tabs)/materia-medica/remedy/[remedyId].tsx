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
import { useRemedy } from '@/src/hooks/useRemedies';
import { useRemedySections, useMMEntriesForRemedy } from '@/src/hooks/useMateriaMedica';
import { useFontSize } from '@/src/hooks/useFontSize';
import type { MMSection } from '@/src/db/types';

const BOERICKE_BOOK_ID = 1; // Boericke's MM is book ID 1

function SectionCard({
  section,
  fontSize,
  lineHeight,
}: {
  section: MMSection;
  fontSize: number;
  lineHeight: number;
}) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>{section.section_name}</Text>
      <Text style={[styles.sectionContent, { fontSize, lineHeight }]}>
        {section.content}
      </Text>
    </View>
  );
}

export default function RemedyDetailScreen() {
  const { remedyId } = useLocalSearchParams<{ remedyId: string }>();
  const id = remedyId ? parseInt(remedyId, 10) : null;

  const { remedy, loading: remedyLoading } = useRemedy(id);
  const { sections, loading: sectionsLoading } = useRemedySections(
    BOERICKE_BOOK_ID,
    id
  );
  const { entries, loading: entriesLoading } = useMMEntriesForRemedy(id);
  const { fontSize, lineHeight } = useFontSize();

  const loading = remedyLoading || sectionsLoading || entriesLoading;

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Loading...' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
        </View>
      </>
    );
  }

  if (!remedy) {
    return (
      <>
        <Stack.Screen options={{ title: 'Not Found' }} />
        <View style={styles.centered}>
          <Text style={styles.errorText}>Remedy not found</Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: remedy.abbr }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.remedyName}>{remedy.name}</Text>
          {remedy.common_name ? (
            <Text style={styles.commonName}>{remedy.common_name}</Text>
          ) : null}
          <View style={styles.metaRow}>
            <View style={styles.abbrBadge}>
              <Text style={styles.abbrText}>{remedy.abbr}</Text>
            </View>
            {remedy.kingdom ? (
              <Text style={styles.kingdom}>{remedy.kingdom}</Text>
            ) : null}
          </View>
        </View>

        {/* Sections */}
        {sections.length > 0 ? (
          sections.map((section) => (
            <SectionCard
              key={section.id}
              section={section}
              fontSize={fontSize}
              lineHeight={lineHeight}
            />
          ))
        ) : entries.length > 0 ? (
          entries.map((entry) => (
            <SectionCard
              key={entry.id}
              section={{
                id: entry.id,
                entry_id: entry.id,
                section_name: entry.book_title,
                content: entry.content,
                sort_order: 0,
              }}
              fontSize={fontSize}
              lineHeight={lineHeight}
            />
          ))
        ) : (
          <View style={styles.noContent}>
            <Text style={styles.noContentText}>
              No materia medica content available for this remedy yet.
            </Text>
          </View>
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
  contentContainer: {
    paddingBottom: 32,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.light,
  },
  errorText: {
    fontSize: 16,
    color: colors.gray[500],
  },
  header: {
    padding: 16,
    backgroundColor: colors.primary[50],
    borderBottomWidth: 1,
    borderBottomColor: colors.primary[100],
  },
  remedyName: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.gray[900],
  },
  commonName: {
    fontSize: 15,
    color: colors.gray[600],
    fontStyle: 'italic',
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 10,
  },
  abbrBadge: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  abbrText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
  kingdom: {
    fontSize: 13,
    color: colors.gray[500],
    fontWeight: '500',
  },
  sectionCard: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary[700],
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionContent: {
    color: colors.gray[800],
  },
  noContent: {
    padding: 32,
    alignItems: 'center',
  },
  noContentText: {
    fontSize: 15,
    color: colors.gray[500],
    textAlign: 'center',
  },
});
