import React, { memo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors } from '@/src/theme/colors';
import type { Remedy } from '@/src/db/types';

interface RemedyCardProps {
  remedy: Remedy;
  onPress: (remedy: Remedy) => void;
}

function RemedyCardComponent({ remedy, onPress }: RemedyCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
      onPress={() => onPress(remedy)}
    >
      <View style={styles.abbrContainer}>
        <Text style={styles.abbr}>{remedy.abbr}</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.name} numberOfLines={1}>
          {remedy.name}
        </Text>
        {remedy.common_name ? (
          <Text style={styles.commonName} numberOfLines={1}>
            {remedy.common_name}
          </Text>
        ) : null}
      </View>
      {remedy.kingdom ? (
        <View style={[styles.kingdomBadge, getKingdomStyle(remedy.kingdom)]}>
          <Text style={[styles.kingdomText, getKingdomTextStyle(remedy.kingdom)]}>
            {remedy.kingdom.charAt(0)}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function getKingdomStyle(kingdom: string) {
  switch (kingdom.toLowerCase()) {
    case 'plant':
      return { backgroundColor: '#dcfce7' };
    case 'animal':
      return { backgroundColor: '#fef3c7' };
    case 'mineral':
      return { backgroundColor: '#dbeafe' };
    case 'nosode':
      return { backgroundColor: '#fce7f3' };
    default:
      return { backgroundColor: colors.gray[100] };
  }
}

function getKingdomTextStyle(kingdom: string) {
  switch (kingdom.toLowerCase()) {
    case 'plant':
      return { color: '#166534' };
    case 'animal':
      return { color: '#92400e' };
    case 'mineral':
      return { color: '#1e40af' };
    case 'nosode':
      return { color: '#9d174d' };
    default:
      return { color: colors.gray[600] };
  }
}

export const RemedyCard = memo(RemedyCardComponent);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.background.light,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[200],
  },
  pressed: {
    backgroundColor: colors.gray[50],
  },
  abbrContainer: {
    backgroundColor: colors.primary[50],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 12,
    minWidth: 64,
    alignItems: 'center',
  },
  abbr: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary[700],
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.gray[900],
  },
  commonName: {
    fontSize: 13,
    color: colors.gray[500],
    marginTop: 2,
  },
  kingdomBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  kingdomText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
