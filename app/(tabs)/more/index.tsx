import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface MenuItemProps {
  icon: IoniconsName;
  title: string;
  subtitle: string;
  onPress?: () => void;
}

function MenuItem({ icon, title, subtitle, onPress }: MenuItemProps) {
  return (
    <Pressable style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuIconContainer}>
        <Ionicons name={icon} size={22} color={colors.primary[600]} />
      </View>
      <View style={styles.menuTextContainer}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
    </Pressable>
  );
}

export default function MoreScreen() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ title: 'More' }} />
      <View style={styles.container}>
        <MenuItem
          icon="key-outline"
          title="Keynotes"
          subtitle="Boericke's key symptoms"
          onPress={() => router.push('/(tabs)/more/keynotes' as any)}
        />
        <MenuItem
          icon="flask-outline"
          title="Tissue Salts"
          subtitle="12 Schussler Biochemic Salts"
          onPress={() => router.push('/(tabs)/more/tissue-salts' as any)}
        />
        <MenuItem
          icon="flower-outline"
          title="Bach Flowers"
          subtitle="38 Bach Flower Remedies"
          onPress={() => router.push('/(tabs)/more/bach-flowers' as any)}
        />
        <MenuItem
          icon="git-network-outline"
          title="Remedy Relationships"
          subtitle="Complementary, inimical, antidotes"
          onPress={() => router.push('/(tabs)/more/relationships' as any)}
        />
        <MenuItem
          icon="bulb-outline"
          title="Clinical Tips"
          subtitle="707 clinical tips from Boericke"
          onPress={() => router.push('/(tabs)/more/clinical-tips' as any)}
        />
        <View style={styles.divider} />
        <MenuItem
          icon="folder-outline"
          title="Cases"
          subtitle="Patient case management"
          onPress={() => router.push('/(tabs)/more/cases' as any)}
        />
        <MenuItem
          icon="document-text-outline"
          title="Notes"
          subtitle="Study notes and observations"
          onPress={() => router.push('/(tabs)/more/notes' as any)}
        />
        <MenuItem
          icon="bookmark-outline"
          title="Bookmarks"
          subtitle="Saved items"
          onPress={() => router.push('/(tabs)/more/bookmarks' as any)}
        />
        <MenuItem
          icon="settings-outline"
          title="Settings"
          subtitle="Theme, font size, preferences"
          onPress={() => router.push('/(tabs)/more/settings' as any)}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.light,
    paddingTop: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.background.light,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.gray[900],
  },
  menuSubtitle: {
    fontSize: 13,
    color: colors.gray[500],
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.gray[200],
    marginHorizontal: 16,
    marginVertical: 8,
  },
});
