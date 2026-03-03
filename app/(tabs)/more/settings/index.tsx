import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import { useUserDB } from '@/src/db/providers';

type FontSize = 'small' | 'medium' | 'large';

const FONT_SIZES: { value: FontSize; label: string; preview: number }[] = [
  { value: 'small', label: 'Small', preview: 13 },
  { value: 'medium', label: 'Medium', preview: 15 },
  { value: 'large', label: 'Large', preview: 18 },
];

function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title}</Text>;
}

function SettingRow({
  icon,
  iconColor,
  title,
  subtitle,
  right,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconColor?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.settingRow}>
      <View
        style={[
          styles.settingIcon,
          { backgroundColor: (iconColor ?? colors.primary[500]) + '20' },
        ]}
      >
        <Ionicons
          name={icon}
          size={20}
          color={iconColor ?? colors.primary[600]}
        />
      </View>
      <View style={styles.settingText}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle ? (
          <Text style={styles.settingSubtitle}>{subtitle}</Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export default function SettingsScreen() {
  const db = useUserDB();
  const [fontSize, setFontSize] = useState<FontSize>('medium');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.getFirstAsync<{ value: string }>(
      "SELECT value FROM user_preferences WHERE key = 'font_size'"
    )
      .then((row) => {
        if (row && ['small', 'medium', 'large'].includes(row.value)) {
          setFontSize(row.value as FontSize);
        }
      })
      .finally(() => setLoading(false));
  }, [db]);

  const handleFontSize = useCallback(
    async (value: FontSize) => {
      setFontSize(value);
      await db.runAsync(
        `INSERT INTO user_preferences (key, value) VALUES ('font_size', ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        [value]
      );
    },
    [db]
  );

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Settings' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Settings' }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <SectionHeader title="READING" />
        <View style={styles.card}>
          <SettingRow
            icon="text-outline"
            title="Font Size"
            subtitle="Affects reading screens"
          />
          <View style={styles.fontSizeRow}>
            {FONT_SIZES.map(({ value, label, preview }) => (
              <Pressable
                key={value}
                style={[
                  styles.fontOption,
                  fontSize === value && styles.fontOptionActive,
                ]}
                onPress={() => handleFontSize(value)}
              >
                <Text
                  style={[
                    styles.fontOptionText,
                    { fontSize: preview },
                    fontSize === value && styles.fontOptionTextActive,
                  ]}
                >
                  Aa
                </Text>
                <Text
                  style={[
                    styles.fontOptionLabel,
                    fontSize === value && styles.fontOptionLabelActive,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <SectionHeader title="DATA" />
        <View style={styles.card}>
          <SettingRow
            icon="library-outline"
            title="Reference Database"
            subtitle="Boericke MM · Clarke's Dict · Kent's Repertory"
            right={
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Read-only</Text>
              </View>
            }
          />
          <View style={styles.divider} />
          <SettingRow
            icon="server-outline"
            title="User Database"
            subtitle="Sessions · Cases · Bookmarks"
            right={
              <View style={[styles.badge, styles.badgeGreen]}>
                <Text style={[styles.badgeText, styles.badgeTextGreen]}>
                  Local
                </Text>
              </View>
            }
          />
        </View>

        <SectionHeader title="ABOUT" />
        <View style={styles.card}>
          <SettingRow
            icon="information-circle-outline"
            iconColor={colors.info}
            title="HomeoStudy"
            subtitle="Version 1.0.0 · Built with Expo"
          />
          <View style={styles.divider} />
          <SettingRow
            icon="book-outline"
            iconColor={colors.gray[600]}
            title="Data Sources"
            subtitle="Boericke · Clarke · Kent (Public Domain)"
          />
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface.light },
  content: { paddingBottom: 40 },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.gray[500],
    letterSpacing: 0.8,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 6,
  },
  card: {
    marginHorizontal: 12,
    backgroundColor: colors.background.light,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray[200],
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingText: { flex: 1 },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray[900],
  },
  settingSubtitle: {
    fontSize: 12,
    color: colors.gray[500],
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.gray[200],
    marginLeft: 62,
  },
  fontSizeRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingBottom: 14,
    gap: 10,
  },
  fontOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray[300],
    backgroundColor: colors.surface.light,
  },
  fontOptionActive: {
    borderColor: colors.primary[500],
    backgroundColor: colors.primary[50],
  },
  fontOptionText: {
    color: colors.gray[700],
    fontWeight: '600',
  },
  fontOptionTextActive: { color: colors.primary[700] },
  fontOptionLabel: {
    marginTop: 4,
    fontSize: 11,
    color: colors.gray[500],
  },
  fontOptionLabelActive: { color: colors.primary[600] },
  badge: {
    backgroundColor: colors.gray[100],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeGreen: { backgroundColor: colors.primary[50] },
  badgeText: { fontSize: 11, fontWeight: '600', color: colors.gray[500] },
  badgeTextGreen: { color: colors.primary[600] },
});
