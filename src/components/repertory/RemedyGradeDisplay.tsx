import React from 'react';
import { Text, StyleSheet } from 'react-native';
import type { RemedyGrade } from '@/src/db/types';

interface RemedyGradeDisplayProps {
  abbr: string;
  grade: RemedyGrade | number;
}

/**
 * Displays a remedy abbreviation styled according to its grade.
 * Grade 1: plain (regular)
 * Grade 2: italic
 * Grade 3: bold
 * Grade 4: bold italic
 */
export const RemedyGradeDisplay = React.memo(function RemedyGradeDisplay({
  abbr,
  grade,
}: RemedyGradeDisplayProps) {
  const style = [
    styles.base,
    grade >= 3 && styles.bold,
    (grade === 2 || grade === 4) && styles.italic,
  ];

  return <Text style={style}>{abbr}</Text>;
});

const styles = StyleSheet.create({
  base: {
    fontSize: 13,
    color: '#1a1a1a',
  },
  bold: {
    fontWeight: '800',
  },
  italic: {
    fontStyle: 'italic',
  },
});
