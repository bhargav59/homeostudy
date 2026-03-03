import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { colors } from '@/src/theme/colors';
import { useReferenceDB } from '@/src/db/providers';
import type { ReckewegRemedy, ReckewegIngredient } from '@/src/db/types';

function Section({
  label,
  content,
}: {
  label: string;
  content: string | null | undefined;
}) {
  if (!content) return null;
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{label}</Text>
      <Text style={styles.sectionText}>{content}</Text>
    </View>
  );
}

export default function ReckewegDetailScreen() {
  const { remedyId } = useLocalSearchParams<{ remedyId: string }>();
  const db = useReferenceDB();
  const router = useRouter();
  const [remedy, setRemedy] = useState<ReckewegRemedy | null>(null);
  const [ingredients, setIngredients] = useState<ReckewegIngredient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = Number(remedyId);
    if (!id) return;

    Promise.all([
      db.getFirstAsync<ReckewegRemedy>(
        'SELECT * FROM reckeweg_remedies WHERE id = ?',
        [id]
      ),
      db.getAllAsync<ReckewegIngredient>(
        'SELECT * FROM reckeweg_ingredients WHERE reckeweg_id = ? ORDER BY sort_order ASC',
        [id]
      ),
    ])
      .then(([rem, ings]) => {
        setRemedy(rem ?? null);
        setIngredients(ings);
      })
      .finally(() => setLoading(false));
  }, [db, remedyId]);

  const title = remedy ? `${remedy.code} — ${remedy.name}` : 'Reckeweg';

  return (
    <>
      <Stack.Screen options={{ title: remedy?.code ?? 'Reckeweg' }} />
      <View style={styles.container}>
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
          </View>
        ) : !remedy ? (
          <View style={styles.centered}>
            <Text style={styles.errorText}>Remedy not found.</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.content}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.codeBadge}>
                <Text style={styles.codeText}>{remedy.code}</Text>
              </View>
              <View style={styles.headerBody}>
                <Text style={styles.remedyName}>{remedy.name}</Text>
              </View>
            </View>

            <Section label="Indication" content={remedy.indication} />
            <Section label="Description" content={remedy.description} />
            <Section label="Composition" content={remedy.composition} />
            <Section label="Dosage" content={remedy.dosage} />
            <Section
              label="Contraindications"
              content={remedy.contraindications}
            />
            <Section label="Side Effects" content={remedy.side_effects} />
            <Section label="Notes" content={remedy.notes} />

            {/* Ingredients */}
            {ingredients.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>
                  Ingredients ({ingredients.length})
                </Text>
                <View style={styles.ingredientsBox}>
                  {ingredients.map((ing) => (
                    <Pressable
                      key={ing.id}
                      style={styles.ingredientRow}
                      onPress={
                        ing.remedy_id
                          ? () =>
                              router.push(
                                `/(tabs)/materia-medica/remedy/${ing.remedy_id}` as any
                              )
                          : undefined
                      }
                    >
                      <Text
                        style={[
                          styles.ingredientName,
                          ing.remedy_id ? styles.ingredientLinked : null,
                        ]}
                      >
                        {ing.ingredient_name}
                        {ing.remedy_id ? (
                          <Text style={styles.linkHint}> ↗</Text>
                        ) : null}
                      </Text>
                      {ing.potency ? (
                        <View style={styles.potencyBadge}>
                          <Text style={styles.potencyText}>{ing.potency}</Text>
                        </View>
                      ) : null}
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.bottomSpacer} />
          </ScrollView>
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
  errorText: { fontSize: 16, color: colors.gray[500] },
  content: { padding: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.light,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.gray[200],
    gap: 12,
  },
  codeBadge: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
  },
  headerBody: { flex: 1 },
  remedyName: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.gray[900],
    lineHeight: 22,
  },
  section: {
    backgroundColor: colors.background.light,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary[600],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  sectionText: {
    fontSize: 14,
    color: colors.gray[800],
    lineHeight: 21,
  },
  ingredientsBox: {
    gap: 0,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[200],
  },
  ingredientName: {
    fontSize: 14,
    color: colors.gray[800],
    flex: 1,
    lineHeight: 20,
  },
  ingredientLinked: {
    color: colors.primary[700],
  },
  linkHint: {
    fontSize: 12,
    color: colors.primary[500],
  },
  potencyBadge: {
    backgroundColor: colors.primary[50],
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },
  potencyText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary[700],
  },
  bottomSpacer: { height: 32 },
});
