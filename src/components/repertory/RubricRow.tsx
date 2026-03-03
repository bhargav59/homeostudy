import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import type { RepRubric } from '@/src/db/types';

interface RubricRowProps {
  rubric: RepRubric;
  hasChildren: boolean;
  isExpanded: boolean;
  onPress: (rubric: RepRubric) => void;
  onToggle: (rubric: RepRubric) => void;
}

/**
 * A single rubric row in the tree view.
 * Shows indent based on depth, expand/collapse chevron, name, and remedy count.
 */
export const RubricRow = React.memo(function RubricRow({
  rubric,
  hasChildren,
  isExpanded,
  onPress,
  onToggle,
}: RubricRowProps) {
  const indent = rubric.depth * 16;

  return (
    <View style={[styles.container, { paddingLeft: 12 + indent }]}>
      {hasChildren ? (
        <Pressable
          style={styles.chevron}
          onPress={() => onToggle(rubric)}
          hitSlop={8}
        >
          <Ionicons
            name={isExpanded ? 'chevron-down' : 'chevron-forward'}
            size={16}
            color={colors.gray[500]}
          />
        </Pressable>
      ) : (
        <View style={styles.chevronPlaceholder} />
      )}
      <Pressable
        style={styles.content}
        onPress={() => onPress(rubric)}
        android_ripple={{ color: colors.primary[50] }}
      >
        <Text style={styles.name} numberOfLines={2}>
          {rubric.name}
        </Text>
        {rubric.remedy_count > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{rubric.remedy_count}</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 40,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[100],
    backgroundColor: '#fff',
  },
  chevron: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chevronPlaceholder: {
    width: 24,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingRight: 12,
  },
  name: {
    flex: 1,
    fontSize: 14,
    color: colors.gray[900],
    lineHeight: 20,
  },
  countBadge: {
    backgroundColor: colors.primary[100],
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
    marginLeft: 8,
  },
  countText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary[700],
  },
});
