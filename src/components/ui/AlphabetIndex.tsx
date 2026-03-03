import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors } from '@/src/theme/colors';

interface AlphabetIndexProps {
  letters: string[];
  activeLetter?: string;
  onLetterPress: (letter: string) => void;
}

export function AlphabetIndex({ letters, activeLetter, onLetterPress }: AlphabetIndexProps) {
  return (
    <View style={styles.container}>
      {letters.map((letter) => (
        <Pressable
          key={letter}
          onPress={() => onLetterPress(letter)}
          style={[
            styles.letterButton,
            activeLetter === letter && styles.activeLetter,
          ]}
        >
          <Text
            style={[
              styles.letterText,
              activeLetter === letter && styles.activeLetterText,
            ]}
          >
            {letter}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 2,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 4,
    zIndex: 10,
  },
  letterButton: {
    width: 20,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeLetter: {
    backgroundColor: colors.primary[500],
    borderRadius: 10,
  },
  letterText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.primary[600],
  },
  activeLetterText: {
    color: '#ffffff',
  },
});
