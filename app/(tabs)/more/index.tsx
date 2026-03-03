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
          subtitle="Allen's Keynotes"
        />
        <MenuItem
          icon="flask-outline"
          title="Tissue Salts"
          subtitle="12 Schussler Biochemic Salts"
        />
        <MenuItem
          icon="flower-outline"
          title="Bach Flowers"
          subtitle="38 Bach Flower Remedies"
        />
        <MenuItem
          icon="git-network-outline"
          title="Remedy Relationships"
          subtitle="Complementary, inimical, antidotes"
        />
        <View style={styles.divider} />
        <MenuItem
          icon="folder-outline"
          title="Cases"
          subtitle="Patient case management"
        />
        <MenuItem
          icon="bookmark-outline"
          title="Bookmarks"
          subtitle="Saved items"
        />
        <MenuItem
          icon="settings-outline"
          title="Settings"
          subtitle="Theme, font size, preferences"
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
