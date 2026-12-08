/**
 * KumbhSevak UI — Card Component
 */

import React from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';
import { Colors, BorderRadius, Shadows, Spacing } from '../../constants/Colors';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'elevated' | 'bordered' | 'dark';
  padding?: keyof typeof Spacing | 0;
}

export function Card({ children, style, variant = 'default', padding = 'lg' }: CardProps) {
  return (
    <View
      style={[
        styles.base,
        styles[variant],
        typeof padding === 'number' ? { padding } : { padding: Spacing[padding] },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  default: {
    backgroundColor: Colors.surface,
    ...Shadows.md,
  },
  elevated: {
    backgroundColor: Colors.surface,
    ...Shadows.lg,
  },
  bordered: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dark: {
    backgroundColor: Colors.dark,
  },
});
